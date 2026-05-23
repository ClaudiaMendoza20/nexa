// avatar.js

let pixiApp = null;
let modeloActivo = null;
let modeloInicio = null;

const RUTA_MODELO = "./avatar/modelo.model3.json";

/* ─────────────────────────────
   BOCA (compatibilidad Live2D)
───────────────────────────── */
function setBoca(model, value) {
  if (!model) return;

  const core = model.internalModel.coreModel;

  const ids = [
    "boca"
  ];

  for (const id of ids) {
    try {
      core.setParameterValueById(id, value);
    } catch (e) {}
  }
}
/* ─────────────────────────────
   INIT AVATAR
───────────────────────────── */
async function initAvatar(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  try {
    if (!pixiApp) {
      pixiApp = new PIXI.Application({
        view: canvas,
        resizeTo: canvas.parentElement,
        backgroundAlpha: 0,
        autoStart: true,
      });

      pixiApp.ticker.add(() => {
        if (modeloActivo) {
          modeloActivo.update(pixiApp.ticker.deltaMS);
        }
      });
    } else {
      pixiApp.renderer.view = canvas;
      pixiApp.renderer.resize(
        canvas.parentElement.clientWidth,
        canvas.parentElement.clientHeight
      );
    }

    const model = await PIXI.live2d.Live2DModel.from(RUTA_MODELO);

    // ocultar fallback según el canvas
    const fallback = canvasId === "avatar-inicio"
      ? document.getElementById("fallback-inicio")
      : document.getElementById("fallback-resultado");
    fallback?.classList.add("oculto");

    model.anchor.set(0.5, 0.5);
    model.scale.set(0.12);
    model.x = pixiApp.renderer.width / 1.1;
    model.y = pixiApp.renderer.height / 1.15;

    if (pixiApp.stage.children.length === 0) {
      pixiApp.stage.addChild(model);
    } else {
      pixiApp.stage.removeChildren();
      pixiApp.stage.addChild(model);
    }

    modeloActivo = model;

    console.log("Modelo cargado correctamente");
    return model;

  } catch (err) {
    console.error("❌ Error cargando Live2D:", err);
    return null;
  }
}

/* ─────────────────────────────
   LIP SYNC SIMPLE
───────────────────────────── */
function animarBoca(model, duration) {
  if (!model) return;

  const start = Date.now();

  function loop() {
    const t = (Date.now() - start) / duration;

    if (t >= 1) {
      setBoca(model, 0);
      return;
    }

    let mouth;
    if (t < 0.3) mouth = 0.2;
    else if (t < 0.7) mouth = 0.4;
    else mouth = 0.6;

    setBoca(model, mouth);

    requestAnimationFrame(loop);
  }

  loop();
}

/* ─────────────────────────────
   VOZ BIENVENIDA
───────────────────────────── */
async function avatarSaludar() {
  try {
    if (!modeloActivo) return;

    const res = await fetch(`${API_URL}/voice/welcome`, {
      method: "POST",
    });

    const data = await res.json();

    const binary = atob(data.audio_base64);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: "audio/mpeg" });
    const audio = new Audio(URL.createObjectURL(blob));

    audio.onloadedmetadata = () => {
      animarBoca(modeloActivo, audio.duration * 1000 || 3000);
    };

    await audio.play();

  } catch (err) {
    console.error("Error voz:", err);
  }
}

async function avatarIniciarTest() {
  try {
    const texto =
      "Perfecto, vamos a comenzar el test. " +
      "Responde con sinceridad cada pregunta usando la escala del 1 al 5. " +
      "No hay respuestas correctas o incorrectas.";

    const res = await fetch(`${API_URL}/voice/test_intro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: texto })
    });

    const data = await res.json();

    const binary = atob(data.audio_base64);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: "audio/mpeg" });
    const audio = new Audio(URL.createObjectURL(blob));

    await audio.play();

  } catch (err) {
    console.error("Error avatarIniciarTest:", err);
  }
}
/* ─────────────────────────────
   RESULTADOS
───────────────────────────── */
async function hablarResultados() {
  try {
    const texto = document.getElementById("burbuja-resultado").innerText;

    const res = await fetch(`${API_URL}/voice/test_intro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: texto })
    });

    const data = await res.json();

    const binary = atob(data.audio_base64);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: "audio/mpeg" });
    const audio = new Audio(URL.createObjectURL(blob));

    await audio.play();

  } catch (err) {
    console.error("Error hablarResultadosAudio:", err);
  }
}

/* ─────────────────────────────
   EXPORT GLOBAL
───────────────────────────── */
window.avatarIniciarTest = avatarIniciarTest;
window.avatarSaludar = avatarSaludar;
window.hablarResultados = hablarResultados;
window.initAvatar = initAvatar;