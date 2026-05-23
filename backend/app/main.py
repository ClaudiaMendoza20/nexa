"""
Sistema de Orientación Vocacional — Backend FastAPI
Conecta a Supabase via REST API directamente (sin librería supabase-py)
Ejecutar: uvicorn app.main:app --reload
"""
from app.predictor import VocationalPredictor
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from typing import Dict
import uuid
import httpx
import base64

from app.config import (
    SUPABASE_URL, SUPABASE_KEY, SUPABASE_SERVICE_KEY,
    ALLOWED_ORIGINS, CARRERAS_POR_AREA, AREA_NOMBRES,
    PREGUNTA_INVERTIDA_DESDE, PREGUNTA_INVERTIDA_HASTA,
)
from app.security import (
    sanitize_text, validate_edad,
    validate_respuesta, validate_numero_pregunta,
    SecurityHeaders,
)

BASE_DIR = Path(__file__).resolve().parent

ELEVEN_API_KEY = "sk_1ca1f2f1f8ef74cfd86db3f3bb9e739aa779bdf638724062"
ELEVEN_VOICE_ID = "hpp4J3VqNfWAUOO0d1Us"

predictor = VocationalPredictor(
    model_path=str(BASE_DIR / "models" / "modelo.keras"),
    columns_path=str(BASE_DIR / "models" / "columnas.json")
)

class IARequest(BaseModel):
    sexo: str
    edad: int
    ciudad: str
    respuestas: Dict[str, int]

# ── Supabase REST directo ─────────────────────────────────────────────────────
SUPA_REST = SUPABASE_URL.rstrip("/") + "/rest/v1"
SUPA_HEADERS = {
    "apikey": SUPABASE_SERVICE_KEY,
    "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=representation",
}

async def supa_insert(tabla: str, data: dict) -> dict:
    async with httpx.AsyncClient() as client:
        r = await client.post(
            f"{SUPA_REST}/{tabla}",
            json=data,
            headers=SUPA_HEADERS,
            timeout=10,
        )
        if r.status_code not in (200, 201):
            raise HTTPException(500, f"Supabase error {r.status_code}: {r.text}")
        result = r.json()
        return result[0] if isinstance(result, list) else result

async def supa_insert_many(tabla: str, data: list) -> list:
    async with httpx.AsyncClient() as client:
        r = await client.post(
            f"{SUPA_REST}/{tabla}",
            json=data,
            headers=SUPA_HEADERS,
            timeout=15,
        )
        if r.status_code not in (200, 201):
            raise HTTPException(500, f"Supabase error {r.status_code}: {r.text}")
        return r.json()

async def supa_update(tabla: str, filtro: str, data: dict):
    async with httpx.AsyncClient() as client:
        r = await client.patch(
            f"{SUPA_REST}/{tabla}?{filtro}",
            json=data,
            headers=SUPA_HEADERS,
            timeout=10,
        )
        if r.status_code not in (200, 201, 204):
            raise HTTPException(500, f"Supabase error {r.status_code}: {r.text}")

async def supa_select(tabla: str, filtro: str = "", order: str = "") -> list:
    url = f"{SUPA_REST}/{tabla}"
    params = {}
    if filtro:
        for part in filtro.split("&"):
            k, v = part.split("=", 1)
            params[k] = v
    if order:
        params["order"] = order
    async with httpx.AsyncClient() as client:
        r = await client.get(url, params=params, headers=SUPA_HEADERS, timeout=10)
        if r.status_code != 200:
            raise HTTPException(500, f"Supabase error {r.status_code}: {r.text}")
        return r.json()

# ── Test de conexión ──────────────────────────────────────────────────────────
async def test_conexion():
    try:
        async with httpx.AsyncClient() as client:
            r = await client.get(
                f"{SUPA_REST}/usuarios?limit=1",
                headers=SUPA_HEADERS,
                timeout=5,
            )
        if r.status_code == 200:
            print("✅ Supabase conectado correctamente")
        else:
            print(f"⚠️  Supabase respondió: {r.status_code} — {r.text}")
    except Exception as e:
        print(f"⚠️  No se pudo conectar a Supabase: {e}")

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(title="Sistema de Orientación Vocacional", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(SecurityHeaders)

@app.on_event("startup")
async def startup():
    await test_conexion()

# ── Modelos ───────────────────────────────────────────────────────────────────
class UsuarioCreate(BaseModel):
    nombre: str
    sexo: Optional[str] = ""
    edad: Optional[int] = None
    ciudad: Optional[str] = ""
    estado: Optional[str] = ""
    escuela: Optional[str] = ""
    nivel_educativo: Optional[str] = ""
    grado: Optional[str] = ""
    primera_opcion: Optional[str] = ""
    segunda_opcion: Optional[str] = ""

    @field_validator("nombre")
    @classmethod
    def nombre_valido(cls, v):
        v = sanitize_text(v, 100)
        if not v or len(v) < 2:
            raise ValueError("El nombre debe tener al menos 2 caracteres")
        return v

    @field_validator("edad", mode="before")
    @classmethod
    def edad_valida(cls, v):
        if v is None or v == "":
            return None
        return validate_edad(int(v))

class RespuestaCreate(BaseModel):
    usuario_id: str
    numero_pregunta: int
    area: str
    respuesta: int
    tiempo_pregunta: Optional[int] = 0
    cambio_respuesta: Optional[bool] = False

    @field_validator("respuesta")
    @classmethod
    def resp_valida(cls, v):
        return validate_respuesta(v)

    @field_validator("numero_pregunta")
    @classmethod
    def num_valido(cls, v):
        return validate_numero_pregunta(v)

class RespuestasLote(BaseModel):
    usuario_id: str
    respuestas: List[RespuestaCreate]

class ResultadoCreate(BaseModel):
    usuario_id: str
    area_mayor: str
    area_menor: Optional[str] = None
    ranking_areas: Optional[Any] = None
    carrera_sugerida: Optional[str] = None
    porcentaje: Optional[float] = None

# ── Utilidades ────────────────────────────────────────────────────────────────
def invertir_si_aplica(numero: int, valor: int) -> int:
    if PREGUNTA_INVERTIDA_DESDE <= numero <= PREGUNTA_INVERTIDA_HASTA:
        return 6 - valor
    return valor

# ── Endpoints ─────────────────────────────────────────────────────────────────
@app.get("/")
async def root():
    return {"status": "ok", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# USUARIOS
@app.post("/usuario")
async def crear_usuario(usuario: UsuarioCreate):
    data = {
        "id": str(uuid.uuid4()),
        "nombre": sanitize_text(usuario.nombre),
        "sexo": sanitize_text(usuario.sexo or ""),
        "edad": usuario.edad,
        "ciudad": sanitize_text(usuario.ciudad or ""),
        "estado": sanitize_text(usuario.estado or ""),
        "escuela": sanitize_text(usuario.escuela or ""),
        "nivel_educativo": sanitize_text(usuario.nivel_educativo or ""),
        "grado": sanitize_text(usuario.grado or ""),
        "primera_opcion": sanitize_text(usuario.primera_opcion or ""),
        "segunda_opcion": sanitize_text(usuario.segunda_opcion or ""),
        "timestamp_inicio": datetime.now().isoformat(),
    }
    result = await supa_insert("usuarios", data)
    return {"success": True, "usuario_id": data["id"]}

@app.patch("/usuario/{usuario_id}/finalizar")
async def finalizar_usuario(usuario_id: str, tiempo_total: int = 0):
    await supa_update("usuarios", f"id=eq.{usuario_id}", {
        "timestamp_fin": datetime.now().isoformat(),
        "tiempo_total": tiempo_total,
    })
    return {"success": True}

# RESPUESTAS
@app.post("/respuesta")
async def guardar_respuesta(r: RespuestaCreate):
    valor_final = invertir_si_aplica(r.numero_pregunta, r.respuesta)
    data = {
        "usuario_id": r.usuario_id,
        "numero_pregunta": r.numero_pregunta,
        "area": r.area,
        "respuesta": valor_final,
        "tiempo_pregunta": r.tiempo_pregunta or 0,
        "cambio_respuesta": r.cambio_respuesta or False,
    }
    result = await supa_insert("respuestas", data)
    return {"success": True}

@app.post("/respuestas/lote")
async def guardar_lote(lote: RespuestasLote):
    datos = []
    for r in lote.respuestas:
        valor_final = invertir_si_aplica(r.numero_pregunta, r.respuesta)
        datos.append({
            "usuario_id": lote.usuario_id,
            "numero_pregunta": r.numero_pregunta,
            "area": r.area,
            "respuesta": valor_final,
            "tiempo_pregunta": r.tiempo_pregunta or 0,
            "cambio_respuesta": r.cambio_respuesta or False,
        })
    await supa_insert_many("respuestas", datos)
    return {"success": True, "count": len(datos)}

# RESULTADOS
@app.post("/resultado")
async def guardar_resultado(resultado: ResultadoCreate):
    data = {
        "usuario_id": resultado.usuario_id,
        "area_mayor": resultado.area_mayor,
        "area_menor": resultado.area_menor,
        "ranking_areas": resultado.ranking_areas,
        "carrera_sugerida": resultado.carrera_sugerida,
        "porcentaje": resultado.porcentaje,
        "timestamp": datetime.now().isoformat(),
    }
    await supa_insert("resultados", data)
    return {"success": True}

@app.get("/estadisticas")
async def estadisticas():
    try:
        usuarios = await supa_select("usuarios", "select=id")
        resultados = await supa_select("resultados", "select=id")
        return {
            "total_usuarios": len(usuarios),
            "total_resultados": len(resultados),
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        return {"error": str(e)}

@app.post("/ia/predict")
async def ia_predict(req: IARequest):

    result = predictor.predict(
        respuestas=req.respuestas,
        sexo=req.sexo,
        edad=req.edad,
        ciudad=req.ciudad
    )

    result["texto_avatar"] = predictor.generar_texto_avatar(result)
    return result

class FinalizarTestRequest(BaseModel):
    usuario_id: str
    sexo: str
    edad: int
    ciudad: str
    respuestas: Dict[str, int]
    tiempo_total: Optional[int] = 0
    
@app.post("/voice/test_intro")
async def voice_test_intro(payload: dict):
    texto = payload.get("text", "")

    audio = await generar_voz(texto)

    return {
        "audio_base64": base64.b64encode(audio).decode()
    }

@app.post("/finalizar-test")
async def finalizar_test(req: FinalizarTestRequest):

    # 1) Guardar respuestas en Supabase (tabla respuestas)
    datos_respuestas = []

    for key, valor in req.respuestas.items():

        # Convertir "r1" -> 1
        if isinstance(key, str) and key.startswith("r"):
            numero = int(key.replace("r", ""))
        else:
            numero = int(key)

        valor_final = invertir_si_aplica(numero, int(valor))

        datos_respuestas.append({
            "usuario_id": req.usuario_id,
            "numero_pregunta": numero,
            "area": "X",  # si no usas el campo area, puedes dejarlo fijo
            "respuesta": valor_final,
            "tiempo_pregunta": 0,
            "cambio_respuesta": False,
        })

    await supa_insert_many("respuestas", datos_respuestas)

    # 2) Ejecutar IA
    pred_result = predictor.predict(
        respuestas=req.respuestas,
        sexo=req.sexo,
        edad=req.edad,
        ciudad=req.ciudad
    )

    pred_result["texto_avatar"] = predictor.generar_texto_avatar(pred_result)

    # 3) Sacar top area
    top_area = pred_result["top_3_areas"][0]["area"]
    top_nombre = pred_result["top_3_areas"][0]["nombre_area"]
    top_porcentaje = pred_result["top_3_areas"][0]["porcentaje"]

    # 4) Carrera sugerida (primera recomendada si existe)
    carrera_sugerida = None
    if len(pred_result["carreras_recomendadas"]) > 0:
        carrera_sugerida = pred_result["carreras_recomendadas"][0]["nombre"]

    # 5) Guardar resultado en Supabase
    resultado_db = {
        "usuario_id": req.usuario_id,
        "area_mayor": top_nombre,
        "ranking_areas": pred_result["ranking"],
        "carrera_sugerida": carrera_sugerida,
        "porcentaje": float(top_porcentaje),
        "timestamp": datetime.now().isoformat(),
    }

    await supa_insert("resultados", resultado_db)

    # 6) Finalizar usuario
    await supa_update("usuarios", f"id=eq.{req.usuario_id}", {
        "timestamp_fin": datetime.now().isoformat(),
        "tiempo_total": req.tiempo_total or 0,
    })

    # 7) Respuesta final al frontend
    return {
        "success": True,
        "usuario_id": req.usuario_id,
        "prediccion": pred_result
    }

@app.get("/usuario/{usuario_id}/resultado")
async def obtener_resultado_usuario(usuario_id: str):
    try:
        resultados = await supa_select(
            "resultados",
            filtro=f"usuario_id=eq.{usuario_id}",
            order="timestamp.desc"
        )

        if not resultados or len(resultados) == 0:
            raise HTTPException(status_code=404, detail="No hay resultados para este usuario")

        return {
            "success": True,
            "usuario_id": usuario_id,
            "resultado": resultados[0]
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
 
async def generar_voz(texto: str):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVEN_VOICE_ID}"

    headers = {
        "xi-api-key": ELEVEN_API_KEY,
        "Content-Type": "application/json"
    }

    payload = {
        "text": texto,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {
            "stability": 0.5,
            "similarity_boost": 0.75
        }
    }

    async with httpx.AsyncClient() as client:
        r = await client.post(url, json=payload, headers=headers)

        if r.status_code != 200:
            raise Exception(f"ElevenLabs error: {r.text}")

        return r.content  # AUDIO BINARIO
    
@app.post("/voice/welcome") 
async def voice_welcome(): 
    try: 
        texto = (
            "¡Hola! Soy tu orientadora vocacional. "
            "Voy a ayudarte a descubrir cuál es la carrera ideal para ti. "
            "Completa tus datos y comienza el test. "
            "¡Tómate tu tiempo y responde con sinceridad!"
        )
    
        audio = await generar_voz(texto) 
        
        return { 
            "text": texto, 
            "audio_base64": base64.b64encode(audio).decode() 
        } 
    except Exception as e: 
        print("VOICE ERROR:", e) 
        raise HTTPException(status_code=500, detail=str(e))
    
@app.post("/voice/instructions")
async def voice_instructions():
    texto = (
        "Responde con sinceridad. No hay respuestas correctas o incorrectas. "
        "Este test analizará tus intereses y habilidades."
    )

    audio = await generar_voz(texto)

    return {
        "text": texto,
        "audio_base64": base64.b64encode(audio).decode()
    }