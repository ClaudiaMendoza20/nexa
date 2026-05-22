"""
Seguridad y validaciones del sistema
"""
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
import html


def sanitize_text(value: str, max_length: int = 200) -> str:
    if not value:
        return value
    value = str(value).strip()
    value = html.escape(value)
    return value[:max_length]


def validate_edad(edad: int) -> int:
    if edad < 10 or edad > 100:
        raise ValueError("Edad fuera de rango válido (10-100)")
    return edad


def validate_respuesta(respuesta: int) -> int:
    if respuesta < 1 or respuesta > 5:
        raise ValueError("Respuesta fuera de escala (1-5)")
    return respuesta


def validate_numero_pregunta(numero: int) -> int:
    if numero < 1 or numero > 220:
        raise ValueError("Número de pregunta fuera de rango (1-220)")
    return numero


class SecurityHeaders(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "SAMEORIGIN"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        return response