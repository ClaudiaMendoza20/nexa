# Sistema de Orientación Vocacional

## Estructura del proyecto

```
proyecto/
├── app/
│   ├── __init__.py
│   ├── main.py          ← FastAPI backend
│   ├── config.py        ← Configuración y constantes
│   └── security.py      ← Validaciones y seguridad
├── frontend/
│   ├── index.html       ← Interfaz completa
│   ├── app.js           ← Lógica de la app
│   ├── api.js           ← Llamadas al backend
│   └── preguntas.json   ← 220 preguntas
├── schema.sql           ← SQL para Supabase
├── requirements.txt
├── .env.example
└── README.md
```

## Instalación

### 1. Clonar y configurar entorno

```bash
python -m venv venv
source venv/bin/activate        # Linux/Mac
# venv\Scripts\activate         # Windows
pip install -r requirements.txt
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
# Editar .env con tus credenciales de Supabase
```

### 3. Configurar Supabase

1. Crear proyecto en https://supabase.com
2. Ir a SQL Editor y ejecutar `schema.sql`
3. Copiar URL y anon key al `.env`

### 4. Ejecutar backend

```bash
uvicorn app.main:app --reload
```

El backend estará en: http://localhost:8000

### 5. Ejecutar frontend

Cualquiera de estas opciones:

```bash
# Con Python
cd frontend
python -m http.server 5500

# Con VS Code: instalar "Live Server" y abrir index.html
# Con Node.js:
npx serve frontend
```

Abrir: http://localhost:5500

## Endpoints disponibles

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/usuario` | Crear usuario |
| GET | `/usuario/{id}` | Obtener usuario |
| PATCH | `/usuario/{id}/finalizar` | Marcar como finalizado |
| POST | `/respuesta` | Guardar respuesta individual |
| POST | `/respuestas/lote` | Guardar múltiples respuestas |
| GET | `/respuestas/{id}` | Obtener respuestas de usuario |
| POST | `/resultado` | Guardar resultado |
| GET | `/resultado/{id}` | Obtener resultado |
| GET | `/resultado/{id}/calcular` | Calcular resultado desde BD |
| GET | `/estadisticas` | Estadísticas globales |
| GET | `/health` | Health check |

## Áreas del test

| Área | Nombre | Preguntas |
|------|--------|-----------|
| A | Tecnología y Programación | 1-20 |
| B | Ciencias Naturales | 21-40 |
| C | Ciencias de la Salud | 41-60 |
| D | Negocios y Administración | 61-80 |
| E | Ciencias Sociales | 81-100 |
| F | Comunicación y Lenguaje | 101-120 |
| G | Arte y Diseño | 121-140 |
| H | Ingeniería Aplicada | 141-160 |
| I | Preferencias Personales | 161-180 |
| J | Pensamiento Analítico | 181-200 |
| K | Valores y Humanidades | 201-210 |
| L | Control de Consistencia (invertidas) | 211-220 |

## Notas importantes

- Las preguntas 211-220 (área L) son invertidas: `valor = 6 - valor`
- El cálculo de resultados se hace **localmente en el frontend** (sin depender del backend para mostrar resultados)
- El backend también guarda el resultado en Supabase vía `/resultado`
- El sistema funciona en **modo demo** si Supabase no está configurado
