"""
Configuración del Sistema de Orientación Vocacional
"""
import os
from dotenv import load_dotenv

load_dotenv()

# ── Supabase ──────────────────────────────────────────────────────────────────
SUPABASE_URL = os.getenv("SUPABASE_URL", "https://qpdaxnqhhcijjpwzjwdc.supabase.co")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY", "")
# ── App ───────────────────────────────────────────────────────────────────────
APP_HOST = os.getenv("APP_HOST", "0.0.0.0")
APP_PORT = int(os.getenv("APP_PORT", "8000"))
DEBUG = os.getenv("DEBUG", "True").lower() == "true"

ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://automatic-space-telegram-v6v445jqvpxqcwq44-3000.app.github.dev"
]

# ── Áreas del test ────────────────────────────────────────────────────────────
AREA_NOMBRES = {
    "A": "Tecnología y Programación",
    "B": "Ciencias Naturales",
    "C": "Ciencias de la Salud",
    "D": "Negocios y Administración",
    "E": "Ciencias Sociales",
    "F": "Comunicación y Lenguaje",
    "G": "Arte y Diseño",
    "H": "Ingeniería Aplicada",
    "I": "Preferencias Personales",
    "J": "Pensamiento Analítico",
    "K": "Valores y Humanidades",
    "L": "Control de Consistencia",
}

# ── Preguntas invertidas (área L: 211–220) ────────────────────────────────────
PREGUNTA_INVERTIDA_DESDE = 211
PREGUNTA_INVERTIDA_HASTA = 220

# ── Carreras por área ─────────────────────────────────────────────────────────
CARRERAS_POR_AREA = {
    "A": ["Ingeniería en Sistemas", "Inteligencia Artificial", "Ciberseguridad", "Ciencia de Datos", "Desarrollo de Software"],
    "B": ["Biología", "Química", "Física", "Biotecnología", "Bioquímica"],
    "C": ["Medicina", "Psicología", "Enfermería", "Nutrición", "Odontología"],
    "D": ["Administración de Empresas", "Finanzas", "Marketing", "Contaduría", "Negocios Internacionales"],
    "E": ["Derecho", "Criminología", "Sociología", "Trabajo Social", "Relaciones Internacionales"],
    "F": ["Comunicación", "Docencia / Pedagogía", "Periodismo", "Relaciones Públicas", "Lingüística"],
    "G": ["Diseño Gráfico", "Arquitectura", "Animación Digital", "Artes Visuales", "Diseño de Modas"],
    "H": ["Ingeniería Civil", "Ingeniería Industrial", "Mecatrónica", "Ingeniería Eléctrica", "Ingeniería Mecánica"],
    "I": ["Psicología", "Administración", "Educación", "Recursos Humanos", "Coaching"],
    "J": ["Matemáticas", "Estadística", "Física", "Economía", "Ingeniería"],
    "K": ["Filosofía", "Ética y Humanidades", "Trabajo Social", "Pedagogía", "Teología"],
    "L": ["Orientación personalizada recomendada"],
}