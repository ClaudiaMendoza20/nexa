"""
Sistema de Orientación Vocacional — Backend FastAPI
Sin dependencia de TensorFlow/predictor para funcionar correctamente
"""
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from typing import Optional, List, Any, Dict
from datetime import datetime
import uuid, httpx, math

# ── Configuración ─────────────────────────────────────────────────────────────
SUPABASE_URL         = "https://qpdaxnqhhcijjpwzjwdc.supabase.co"
SUPABASE_SERVICE_KEY = ""

ALLOWED_ORIGINS = [
    "http://localhost:3000", "http://127.0.0.1:3000",
    "http://localhost:5500", "http://127.0.0.1:5500",
    "http://localhost:5501", "http://127.0.0.1:5501",
    "http://localhost:8080", "http://127.0.0.1:8080",
]

AREA_NOMBRES = {
    "A": "Tecnología y Programación", "B": "Ciencias Naturales",
    "C": "Ciencias de la Salud",      "D": "Negocios y Administración",
    "E": "Ciencias Sociales",         "F": "Comunicación y Lenguaje",
    "G": "Arte y Diseño",             "H": "Ingeniería Aplicada",
    "I": "Preferencias Personales",   "J": "Pensamiento Analítico",
    "K": "Valores y Humanidades",     "L": "Control de Consistencia",
}

CARRERAS_POR_AREA = {
    "A": ["Ingeniería en Sistemas Computacionales", "Inteligencia Artificial", "Ciberseguridad"],
    "B": ["Biología", "Química", "Biotecnología"],
    "C": ["Medicina", "Psicología", "Enfermería", "Nutrición"],
    "D": ["Administración de Empresas", "Finanzas", "Marketing"],
    "E": ["Derecho", "Criminología", "Sociología"],
    "F": ["Ciencias de la Comunicación", "Docencia / Pedagogía", "Periodismo"],
    "G": ["Diseño Gráfico", "Arquitectura", "Animación Digital"],
    "H": ["Ingeniería Civil", "Ingeniería Industrial", "Mecatrónica"],
    "I": ["Psicología", "Recursos Humanos"],
    "J": ["Matemáticas", "Estadística", "Economía"],
    "K": ["Filosofía", "Trabajo Social"],
    "L": ["Orientación personalizada recomendada"],
}

PREGUNTA_INVERTIDA_DESDE = 211
PREGUNTA_INVERTIDA_HASTA = 220

# ── Supabase REST ─────────────────────────────────────────────────────────────
SUPA_REST = SUPABASE_URL.rstrip("/") + "/rest/v1"
SUPA_HEADERS = {
    "apikey":        SUPABASE_SERVICE_KEY,
    "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}",
    "Content-Type":  "application/json",
    "Prefer":        "return=representation",
}

async def supa_insert(tabla: str, data: dict) -> dict:
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{SUPA_REST}/{tabla}", json=data,
                              headers=SUPA_HEADERS, timeout=10)
        if r.status_code not in (200, 201):
            raise HTTPException(500, f"Supabase error {r.status_code}: {r.text}")
        result = r.json()
        return result[0] if isinstance(result, list) else result

async def supa_insert_many(tabla: str, data: list) -> list:
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{SUPA_REST}/{tabla}", json=data,
                              headers=SUPA_HEADERS, timeout=15)
        if r.status_code not in (200, 201):
            raise HTTPException(500, f"Supabase error {r.status_code}: {r.text}")
        return r.json()

async def supa_update(tabla: str, filtro: str, data: dict):
    async with httpx.AsyncClient() as client:
        r = await client.patch(f"{SUPA_REST}/{tabla}?{filtro}", json=data,
                               headers=SUPA_HEADERS, timeout=10)
        if r.status_code not in (200, 201, 204):
            raise HTTPException(500, f"Supabase error {r.status_code}: {r.text}")

async def supa_select(tabla: str, filtro: str = "", order: str = "") -> list:
    params = {}
    if filtro:
        for part in filtro.split("&"):
            k, v = part.split("=", 1)
            params[k] = v
    if order:
        params["order"] = order
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{SUPA_REST}/{tabla}", params=params,
                             headers=SUPA_HEADERS, timeout=10)
        if r.status_code != 200:
            raise HTTPException(500, f"Supabase error {r.status_code}: {r.text}")
        return r.json()

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(title="Sistema de Orientación Vocacional", version="1.0.0")

app.add_middleware(CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    try:
        async with httpx.AsyncClient() as client:
            r = await client.get(f"{SUPA_REST}/usuarios?limit=1",
                                 headers=SUPA_HEADERS, timeout=5)
        if r.status_code == 200:
            print("✅ Supabase conectado correctamente")
        else:
            print(f"⚠️  Supabase: {r.status_code}")
    except Exception as e:
        print(f"⚠️  Supabase no disponible: {e}")
    print("✅ Backend listo en http://127.0.0.1:8000")

# ── Modelos Pydantic ──────────────────────────────────────────────────────────
import html as html_lib

def sanitize(v: str, maxlen: int = 200) -> str:
    return html_lib.escape(str(v).strip())[:maxlen]

class UsuarioCreate(BaseModel):
    nombre:          str
    sexo:            Optional[str] = ""
    edad:            Optional[int] = None
    ciudad:          Optional[str] = ""
    estado:          Optional[str] = ""
    escuela:         Optional[str] = ""
    nivel_educativo: Optional[str] = ""
    grado:           Optional[str] = ""
    primera_opcion:  Optional[str] = ""
    segunda_opcion:  Optional[str] = ""

    @field_validator("nombre")
    @classmethod
    def nombre_valido(cls, v):
        v = sanitize(v, 100)
        if not v or len(v) < 2:
            raise ValueError("Nombre muy corto")
        return v

    @field_validator("edad", mode="before")
    @classmethod
    def edad_valida(cls, v):
        if v is None or v == "":
            return None
        v = int(v)
        if not (10 <= v <= 100):
            raise ValueError("Edad fuera de rango")
        return v

class RespuestaCreate(BaseModel):
    usuario_id:       str
    numero_pregunta:  int
    area:             str
    respuesta:        int
    tiempo_pregunta:  Optional[int] = 0
    cambio_respuesta: Optional[bool] = False

    @field_validator("respuesta")
    @classmethod
    def resp_valida(cls, v):
        if not (1 <= v <= 5):
            raise ValueError("Respuesta fuera de escala")
        return v

class RespuestasLote(BaseModel):
    usuario_id: str
    respuestas: List[RespuestaCreate]

class ResultadoCreate(BaseModel):
    usuario_id:      str
    area_mayor:      str
    area_menor:      Optional[str] = None
    ranking_areas:   Optional[Any] = None
    carrera_sugerida:Optional[str] = None
    porcentaje:      Optional[float] = None

class FinalizarTestRequest(BaseModel):
    usuario_id:  str
    sexo:        str
    edad:        int
    ciudad:      str
    respuestas:  Dict[str, int]
    tiempo_total:Optional[int] = 0

# ── Utilidades ────────────────────────────────────────────────────────────────
def invertir_si_aplica(numero: int, valor: int) -> int:
    if PREGUNTA_INVERTIDA_DESDE <= numero <= PREGUNTA_INVERTIDA_HASTA:
        return 6 - valor
    return valor

def calcular_perfil(respuestas: dict) -> dict:
    """Calcula perfil vocacional con softmax — sin TensorFlow."""
    puntajes = {a: 0 for a in AREA_NOMBRES if a != "L"}
    conteos  = {a: 0 for a in AREA_NOMBRES if a != "L"}
    puntaje_L = []

    for key, valor in respuestas.items():
        num = int(key.replace("r", "")) if isinstance(key, str) and key.startswith("r") else int(key)
        valor_final = invertir_si_aplica(num, int(valor))

        # Determinar área por número de pregunta
        area = None
        areas_orden = ["A","B","C","D","E","F","G","H","I","J","K","L"]
        rangos = {
            "A": range(1,21),   "B": range(21,41),  "C": range(41,61),
            "D": range(61,81),  "E": range(81,101),  "F": range(101,121),
            "G": range(121,141),"H": range(141,161), "I": range(161,181),
            "J": range(181,201),"K": range(201,211), "L": range(211,221),
        }
        for a, rng in rangos.items():
            if num in rng:
                area = a
                break

        if area == "L":
            puntaje_L.append(valor_final)
        elif area and area in puntajes:
            puntajes[area] += valor_final
            conteos[area]  += 1

    # Porcentaje simple por área
    porcentajes = {}
    for a in puntajes:
        if conteos[a] > 0:
            porcentajes[a] = round((puntajes[a] / conteos[a] / 5) * 100, 1)
        else:
            porcentajes[a] = 0.0

    # Softmax para suavizar
    vals    = list(porcentajes.values())
    max_val = max(vals) if vals else 1
    exp_v   = {a: math.exp((v - max_val) / 10) for a, v in porcentajes.items()}
    total   = sum(exp_v.values())
    softmax_pct = {a: round(exp_v[a] / total * 100, 1) for a in exp_v}

    ranking = sorted(softmax_pct.items(), key=lambda x: x[1], reverse=True)

    consistencia_ok = True
    if puntaje_L:
        promedio_L = sum(puntaje_L) / len(puntaje_L)
        consistencia_ok = promedio_L <= 2.5

    top3 = ranking[:3]
    area_mayor = ranking[0][0] if ranking else "A"
    carrera_sugerida = CARRERAS_POR_AREA.get(area_mayor, [""])[0]

    return {
        "area_mayor":      area_mayor,
        "area_menor":      ranking[-1][0] if ranking else None,
        "carrera_sugerida":carrera_sugerida,
        "porcentaje":      ranking[0][1] if ranking else 0,
        "consistencia_ok": consistencia_ok,
        "ranking": [
            {"area": a, "nombre_area": AREA_NOMBRES.get(a, a),
             "porcentaje": p, "score": round(p/100, 4)}
            for a, p in ranking
        ],
        "top_3_areas": [
            {"area": a, "nombre_area": AREA_NOMBRES.get(a, a), "porcentaje": p}
            for a, p in top3
        ],
    }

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
        "id":              str(uuid.uuid4()),
        "nombre":          sanitize(usuario.nombre),
        "sexo":            sanitize(usuario.sexo or ""),
        "edad":            usuario.edad,
        "ciudad":          sanitize(usuario.ciudad or ""),
        "estado":          sanitize(usuario.estado or ""),
        "escuela":         sanitize(usuario.escuela or ""),
        "nivel_educativo": sanitize(usuario.nivel_educativo or ""),
        "grado":           sanitize(usuario.grado or ""),
        "primera_opcion":  sanitize(usuario.primera_opcion or ""),
        "segunda_opcion":  sanitize(usuario.segunda_opcion or ""),
        "timestamp_inicio":datetime.now().isoformat(),
    }
    try:
        await supa_insert("usuarios", data)
    except Exception:
        pass  # Continuar aunque Supabase falle
    return {"success": True, "usuario_id": data["id"]}

@app.patch("/usuario/{usuario_id}/finalizar")
async def finalizar_usuario(usuario_id: str, tiempo_total: int = 0):
    try:
        await supa_update("usuarios", f"id=eq.{usuario_id}", {
            "timestamp_fin": datetime.now().isoformat(),
            "tiempo_total":  tiempo_total,
        })
    except Exception:
        pass
    return {"success": True}

# RESPUESTAS
@app.post("/respuesta")
async def guardar_respuesta(r: RespuestaCreate):
    valor_final = invertir_si_aplica(r.numero_pregunta, r.respuesta)
    data = {
        "usuario_id":       r.usuario_id,
        "numero_pregunta":  r.numero_pregunta,
        "area":             r.area,
        "respuesta":        valor_final,
        "tiempo_pregunta":  r.tiempo_pregunta or 0,
        "cambio_respuesta": r.cambio_respuesta or False,
    }
    try:
        await supa_insert("respuestas", data)
    except Exception:
        pass
    return {"success": True}

@app.post("/respuestas/lote")
async def guardar_lote(lote: RespuestasLote):
    datos = []
    for r in lote.respuestas:
        valor_final = invertir_si_aplica(r.numero_pregunta, r.respuesta)
        datos.append({
            "usuario_id":       lote.usuario_id,
            "numero_pregunta":  r.numero_pregunta,
            "area":             r.area,
            "respuesta":        valor_final,
            "tiempo_pregunta":  r.tiempo_pregunta or 0,
            "cambio_respuesta": r.cambio_respuesta or False,
        })
    try:
        await supa_insert_many("respuestas", datos)
    except Exception:
        pass
    return {"success": True, "count": len(datos)}

# RESULTADOS
@app.post("/resultado")
async def guardar_resultado(resultado: ResultadoCreate):
    data = {
        "usuario_id":      resultado.usuario_id,
        "area_mayor":      resultado.area_mayor,
        "area_menor":      resultado.area_menor,
        "ranking_areas":   resultado.ranking_areas,
        "carrera_sugerida":resultado.carrera_sugerida,
        "porcentaje":      resultado.porcentaje,
        "timestamp":       datetime.now().isoformat(),
    }
    try:
        await supa_insert("resultados", data)
    except Exception:
        pass
    return {"success": True}

@app.post("/finalizar-test")
async def finalizar_test(req: FinalizarTestRequest):
    # Calcular perfil sin TensorFlow
    perfil = calcular_perfil(req.respuestas)

    # Guardar respuestas
    datos_respuestas = []
    for key, valor in req.respuestas.items():
        num = int(key.replace("r", "")) if isinstance(key, str) and key.startswith("r") else int(key)
        datos_respuestas.append({
            "usuario_id":       req.usuario_id,
            "numero_pregunta":  num,
            "area":             "X",
            "respuesta":        invertir_si_aplica(num, int(valor)),
            "tiempo_pregunta":  0,
            "cambio_respuesta": False,
        })
    try:
        await supa_insert_many("respuestas", datos_respuestas)
    except Exception:
        pass

    # Guardar resultado
    try:
        await supa_insert("resultados", {
            "usuario_id":       req.usuario_id,
            "area_mayor":       perfil["area_mayor"],
            "ranking_areas":    perfil["ranking"],
            "carrera_sugerida": perfil["carrera_sugerida"],
            "porcentaje":       float(perfil["porcentaje"]),
            "timestamp":        datetime.now().isoformat(),
        })
    except Exception:
        pass

    # Finalizar usuario
    try:
        await supa_update("usuarios", f"id=eq.{req.usuario_id}", {
            "timestamp_fin": datetime.now().isoformat(),
            "tiempo_total":  req.tiempo_total or 0,
        })
    except Exception:
        pass

    return {"success": True, "usuario_id": req.usuario_id, "prediccion": perfil}

@app.get("/estadisticas")
async def estadisticas():
    try:
        usuarios   = await supa_select("usuarios",  "select=id")
        resultados = await supa_select("resultados","select=id")
        return {
            "total_usuarios":   len(usuarios),
            "total_resultados": len(resultados),
            "timestamp":        datetime.now().isoformat(),
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/usuario/{usuario_id}/resultado")
async def obtener_resultado(usuario_id: str):
    try:
        resultados = await supa_select("resultados",
            filtro=f"usuario_id=eq.{usuario_id}", order="timestamp.desc")
        if not resultados:
            raise HTTPException(404, "No hay resultados")
        return {"success": True, "resultado": resultados[0]}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, str(e))