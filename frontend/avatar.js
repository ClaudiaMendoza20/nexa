/**
 * avatar.js — Sistema de Avatar Live2D
 * Compatible con: pixi-live2d-display + Cubism 4 (modelo.model3.json)
 */

var Avatar = {
  apps:    {},
  models:  {},
  hablando: false,
  bocaInterval: null,
};

var RUTA_MODELO = "./avatar/modelo.model3.json";

// ── INIT ──────────────────────────────────────────────────────────────────────
async function initAvatar(canvasId) {
  return await iniciarAvatar(canvasId);
}

async function iniciarAvatar(canvasId) {
  var canvas = document.getElementById(canvasId);
  if (!canvas) return;

  // Esperar a que el canvas tenga dimensiones reales
  var intentos = 0;
  while ((canvas.offsetWidth === 0 || canvas.offsetHeight === 0) && intentos < 30) {
    await new Promise(function(r) { setTimeout(r, 100); });
    intentos++;
  }

  var W = canvas.offsetWidth  || 180;
  var H = canvas.offsetHeight || 240;

  // Verificar que PixiJS y pixi-live2d estén disponibles
  if (typeof PIXI === "undefined") {
    console.warn("PixiJS no disponible — mostrando fallback");
    mostrarFallback(canvasId);
    return;
  }

  if (typeof PIXI.live2d === "undefined") {
    console.warn("pixi-live2d-display no disponible — mostrando fallback");
    mostrarFallback(canvasId);
    return;
  }

  try {
    var app = new PIXI.Application({
      view:            canvas,
      width:           W,
      height:          H,
      backgroundAlpha: 0,
      antialias:       true,
      resolution:      window.devicePixelRatio || 1,
      autoDensity:     true,
    });

    Avatar.apps[canvasId] = app;

    var model = await PIXI.live2d.Live2DModel.from(RUTA_MODELO, {
      autoInteract: false,
      autoUpdate:   true,
    });

    Avatar.models[canvasId] = model;
    app.stage.addChild(model);

    // Escalar para que quepa en el canvas
    var scaleX = (W * 0.92) / model.internalModel.width;
    var scaleY = (H * 0.92) / model.internalModel.height;
    var scale  = Math.min(scaleX, scaleY);
    model.scale.set(scale);
    model.x = (W - model.width)  / 2;
    model.y = (H - model.height) / 2;

    console.log("Avatar Live2D cargado:", canvasId);

    // Animaciones automáticas
    var t = 0;
    var blinkTimer = 0;
    var nextBlink  = 3000 + Math.random() * 2000;

    app.ticker.add(function(delta) {
      t          += delta * 0.016;
      blinkTimer += delta * 16;

      var core = model.internalModel.coreModel;

      try { core.setParameterValueById("ParamBreath",    Math.sin(t * 0.8) * 0.5 + 0.5); } catch(e) {}
      try { core.setParameterValueById("ParamBodyAngleZ", Math.sin(t * 0.3) * 1.5); }      catch(e) {}
      try { core.setParameterValueById("ParamHairFront",  Math.sin(t * 0.4) * 0.3); }      catch(e) {}

      if (blinkTimer > nextBlink) {
        parpadear(core);
        blinkTimer = 0;
        nextBlink  = 3000 + Math.random() * 2000;
      }
    });

    // Seguir el mouse
    document.addEventListener("mousemove", function(e) {
      var m = Avatar.models[canvasId];
      if (!m) return;
      var rect = canvas.getBoundingClientRect();
      if (rect.width === 0) return;
      var dx =  ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
      var dy =  ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
      var core = m.internalModel.coreModel;
      try { core.setParameterValueById("ParamAngleX",   dx *  20); } catch(e) {}
      try { core.setParameterValueById("ParamAngleY",  -dy *  12); } catch(e) {}
      try { core.setParameterValueById("ParamEyeBallX", dx * 0.8); } catch(e) {}
      try { core.setParameterValueById("ParamEyeBallY",-dy * 0.5); } catch(e) {}
    });

  } catch (err) {
    console.error("Error cargando Live2D:", err.message);
    mostrarFallback(canvasId);
  }
}

// ── PARPADEO ──────────────────────────────────────────────────────────────────
function parpadear(core) {
  var vals = [1, 0.5, 0, 0.5, 1];
  var i = 0;
  var iv = setInterval(function() {
    try { core.setParameterValueById("ParamEyeLOpen", vals[i]); } catch(e) {}
    try { core.setParameterValueById("ParamEyeROpen", vals[i]); } catch(e) {}
    i++;
    if (i >= vals.length) clearInterval(iv);
  }, 50);
}

// ── FALLBACK (imagen real) ────────────────────────────────────────────────────
function mostrarFallback(canvasId) {
  // Ocultar canvas
  var canvas = document.getElementById(canvasId);
  if (canvas) canvas.style.display = "none";

  // Usar la función del index.html si existe
  if (typeof mostrarAvatarFallback === "function") {
    mostrarAvatarFallback(canvasId);
    return;
  }

  // Fallback manual con imagen
  var box = canvas ? canvas.parentElement : null;
  if (!box) return;

  // Evitar duplicados
  if (box.querySelector(".avatar-fallback")) return;

  var div = document.createElement("div");
  div.className = "avatar-fallback";
  div.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:8px";

  var img = document.createElement("img");
  img.src   = "./avatar_fallback.png";
  img.alt   = "Orientadora Vocacional";
  img.style.cssText = "width:120px;height:120px;border-radius:50%;object-fit:cover";

  // Si la imagen no carga, mostrar SVG de persona
  img.onerror = function() {
    div.innerHTML =
      '<svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#1a56db" stroke-width="1.5">' +
      '<circle cx="12" cy="8" r="4"/>' +
      '<path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>' +
      '</svg>' +
      '<div style="font-size:11px;color:#475569;font-weight:600;text-align:center">Orientadora<br>Vocacional</div>';
  };

  var nombre = document.createElement("div");
  nombre.style.cssText = "font-size:11px;color:#475569;font-weight:600;text-align:center";
  nombre.textContent   = "Orientadora Vocacional";

  div.appendChild(img);
  div.appendChild(nombre);
  box.appendChild(div);
}

// ── VOZ (Web Speech API) ──────────────────────────────────────────────────────
function avatarHablar(texto, onFin) {
  if (!window.speechSynthesis) return;

  window.speechSynthesis.cancel();

  setTimeout(function() {
    var utt    = new SpeechSynthesisUtterance(texto);
    utt.lang   = "es-MX";
    utt.rate   = 0.9;
    utt.pitch  = 1.1;
    utt.volume = 1;

    var voces = window.speechSynthesis.getVoices();
    var voz   = voces.find(function(v) { return v.lang === "es-MX"; })
             || voces.find(function(v) { return v.lang === "es-US"; })
             || voces.find(function(v) { return v.lang.startsWith("es"); });
    if (voz) utt.voice = voz;

    utt.onstart = function() {
      Avatar.hablando = true;
      document.querySelectorAll(".avatar-box").forEach(function(b) {
        b.classList.add("avatar-hablando");
      });
      // Animar boca
      clearInterval(Avatar.bocaInterval);
      Avatar.bocaInterval = setInterval(function() {
        if (!Avatar.hablando) { clearInterval(Avatar.bocaInterval); return; }
        Object.keys(Avatar.models).forEach(function(id) {
          var m = Avatar.models[id];
          if (!m) return;
          var core     = m.internalModel.coreModel;
          var apertura = 0.2 + Math.random() * 0.7;
          try { core.setParameterValueById("ParamMouthOpenY", apertura); } catch(e) {}
          try { core.setParameterValueById("ParamMouthForm",  Math.random() * 0.3); } catch(e) {}
        });
      }, 100);
    };

    utt.onend = function() {
      Avatar.hablando = false;
      clearInterval(Avatar.bocaInterval);
      Object.keys(Avatar.models).forEach(function(id) {
        var m = Avatar.models[id];
        if (!m) return;
        try { m.internalModel.coreModel.setParameterValueById("ParamMouthOpenY", 0); } catch(e) {}
      });
      document.querySelectorAll(".avatar-box").forEach(function(b) {
        b.classList.remove("avatar-hablando");
      });
      if (onFin) onFin();
    };

    utt.onerror = function() {
      Avatar.hablando = false;
      clearInterval(Avatar.bocaInterval);
    };

    window.speechSynthesis.speak(utt);
  }, 150);
}

// ── MENSAJES PREDEFINIDOS ─────────────────────────────────────────────────────
function avatarSaludar() {
  avatarHablar(
    "¡Hola! Soy tu orientadora vocacional. " +
    "Voy a ayudarte a descubrir cuál es la carrera ideal para ti. " +
    "Completa tus datos y comienza el test. " +
    "¡Tómate tu tiempo y responde con sinceridad!"
  );
}

function avatarIniciarTest() {
  avatarHablar(
    "¡Perfecto! Ahora comenzarás con las preguntas. " +
    "Responde cada una según lo que realmente sientes o piensas. " +
    "No hay respuestas correctas ni incorrectas. ¡Tú puedes!"
  );
}

function hablarResultados(texto) {
  avatarHablar(texto || "¡Felicidades por completar el test! Aquí están tus resultados vocacionales.");
}

// Precargar voces en Chrome
if (window.speechSynthesis) {
  window.speechSynthesis.getVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = function() {
      window.speechSynthesis.getVoices();
    };
  }
}