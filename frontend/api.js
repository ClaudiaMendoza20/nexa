/**
 * api.js — Comunicación con el backend FastAPI
 * NO usar type="module" — las funciones deben ser globales
 */

// Siempre apuntar al backend en puerto 8000
const API_URL = (() => {
  const host = window.location.hostname;

  if (host.includes("app.github.dev")) {
    return window.location.origin.replace("-3000", "-8000");
  }

  return "http://localhost:8000";
})();

async function apiFetch(endpoint, options) {
  options = options || {};
  var url = API_URL + endpoint;

  var controller = new AbortController();
  var timeout = setTimeout(() => controller.abort(), 15000);

  var config = Object.assign({}, options, {
    headers: Object.assign(
      {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-App": "vocacional-v1"
      },
      options.headers || {}
    ),
    signal: controller.signal
  });

  var response;

  try {
    response = await fetch(url, config);
  } catch (err) {
    throw new Error(
      err.name === "AbortError"
        ? "El servidor tardó demasiado en responder."
        : "No se pudo conectar con el servidor. ¿Está corriendo uvicorn?"
    );
  } finally {
    clearTimeout(timeout);
  }

  let data = null;

  try {
    const text = await response.text();
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    data = null;
  }

  if (!response.ok) {
    var msg =
      (data && data.detail) ||
      (data && data.message) ||
      response.statusText ||
      ("Error HTTP " + response.status);

    throw new Error(msg);
  }

  return data;
}

async function crearUsuario(datos) {
  return apiFetch("/usuario", { method: "POST", body: JSON.stringify(datos) });
}

async function guardarRespuesta(datos) {
  return apiFetch("/respuesta", { method: "POST", body: JSON.stringify(datos) });
}

async function guardarRespuestasLote(usuarioId, respuestas) {
  return apiFetch("/respuestas/lote", {
    method: "POST",
    body: JSON.stringify({ usuario_id: usuarioId, respuestas: respuestas }),
  });
}

async function guardarResultado(datos) {
  return apiFetch("/resultado", { method: "POST", body: JSON.stringify(datos) });
}

async function finalizarUsuario(usuarioId, tiempoTotal) {
  return apiFetch("/usuario/" + usuarioId + "/finalizar?tiempo_total=" + (tiempoTotal || 0), {
    method: "PATCH",
  });
}

window.API_URL = API_URL;