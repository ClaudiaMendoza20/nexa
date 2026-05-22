/**
 * api.js — Comunicación con el backend FastAPI
 * NO usar type="module" — las funciones deben ser globales
 */

// Siempre apuntar al backend en puerto 8000
var API_URL = "http://127.0.0.1:8000";
window.API_URL = API_URL;

async function apiFetch(endpoint, options) {
  options = options || {};
  var url = API_URL + endpoint;

  var config = Object.assign({}, options, {
    headers: Object.assign(
      { "Content-Type": "application/json", Accept: "application/json" },
      options.headers || {}
    ),
  });

  var response;
  try {
    response = await fetch(url, config);
  } catch (err) {
    throw new Error(
      "No se pudo conectar con el servidor.\n" +
      "Asegúrate de que uvicorn esté corriendo:\n" +
      "cd backend  →  uvicorn app.main:app --reload"
    );
  }

  var text = "";
  try { text = await response.text(); } catch(e) {}

  var data = null;
  try { data = text ? JSON.parse(text) : null; } catch(e) {}

  if (!response.ok) {
    var msg = (data && data.detail) || (data && data.message) || response.statusText || ("Error " + response.status);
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