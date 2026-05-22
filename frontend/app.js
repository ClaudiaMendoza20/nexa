/**
 * app.js — Sistema de Orientación Vocacional
 * VERSIONES NUEVAS: PDF, historial, mejoras visuales
 */

var Estado = {
  usuarioId: null,
  preguntas: [],
  respuestas: {},
  indice: 0,
  tiempoInicio: null,
  tiempoPreguntaInicio: null,
  datosUsuario: null,
};

var _resultadoGuardado = null;

var AREA_NOMBRES = {
  A: "Tecnología y Programación", B: "Ciencias Naturales",
  C: "Ciencias de la Salud",      D: "Negocios y Administración",
  E: "Ciencias Sociales",         F: "Comunicación y Lenguaje",
  G: "Arte y Diseño",             H: "Ingeniería Aplicada",
  I: "Preferencias Personales",   J: "Pensamiento Analítico",
  K: "Valores y Humanidades",     L: "Control de Consistencia",
};

var CARRERAS_DB = {
  A: [
    { nombre: "Ingeniería en Sistemas Computacionales", universidades: ["ITT","UABC"], descripcion: "Diseña, desarrolla y administra sistemas de software y hardware.", materias: ["Programación","Estructuras de Datos","Inteligencia Artificial","Bases de Datos","Redes"], actitudes: ["Pensamiento lógico","Resolución de problemas","Curiosidad tecnológica","Aprendizaje continuo"], porque: "Tu alto puntaje en tecnología indica que disfrutas resolver problemas con lógica y programar." },
    { nombre: "Inteligencia Artificial", universidades: ["UABC"], descripcion: "Crea sistemas que aprenden y toman decisiones automáticas.", materias: ["Machine Learning","Deep Learning","Estadística","Python","Visión Computacional"], actitudes: ["Análisis crítico","Innovación","Paciencia","Curiosidad científica"], porque: "Tu perfil analítico y tecnológico se alinea con el diseño de algoritmos inteligentes." },
    { nombre: "Ciberseguridad", universidades: ["ITT","UABC"], descripcion: "Protege sistemas y redes contra ataques digitales.", materias: ["Seguridad en Redes","Criptografía","Ethical Hacking","Forense Digital","SO"], actitudes: ["Atención al detalle","Pensamiento estratégico","Responsabilidad","Actualización constante"], porque: "Tu interés en tecnología y análisis es ideal para la defensa digital." },
    { nombre: "Ciencia de Datos", universidades: ["UABC","IBERO"], descripcion: "Analiza grandes volúmenes de información para extraer patrones.", materias: ["Estadística","Python/R","Big Data","Visualización","Machine Learning"], actitudes: ["Curiosidad analítica","Pensamiento crítico","Comunicación de resultados","Precisión"], porque: "Tus respuestas muestran afinidad por analizar datos y encontrar patrones." },
    { nombre: "Desarrollo de Software", universidades: ["ITT","UABC","IBERO"], descripcion: "Construye aplicaciones web, móviles y de escritorio.", materias: ["Programación Web","Diseño de Software","APIs","Git","UX/UI"], actitudes: ["Creatividad técnica","Trabajo en equipo","Orientación al usuario","Mejora continua"], porque: "Tu perfil tecnológico y creativo es ideal para construir productos digitales." }
  ],
  B: [
    { nombre: "Biología", universidades: ["UABC"], descripcion: "Estudia los seres vivos, sus procesos y evolución.", materias: ["Biología Celular","Genética","Ecología","Bioquímica","Microbiología"], actitudes: ["Observación","Paciencia","Método científico","Amor por la naturaleza"], porque: "Tu curiosidad por la vida a nivel molecular define este perfil." },
    { nombre: "Química", universidades: ["UABC"], descripcion: "Investiga la composición y transformación de la materia.", materias: ["Química Orgánica","Fisicoquímica","Termodinámica","Laboratorio","Análisis Instrumental"], actitudes: ["Precisión","Curiosidad experimental","Rigor científico","Paciencia"], porque: "Tu interés en experimentos y reacciones indica vocación científica fuerte." },
    { nombre: "Biotecnología", universidades: ["UABC"], descripcion: "Aplica biología y tecnología para productos innovadores.", materias: ["Biología Molecular","Genómica","Fermentación","Bioinformática","Bioética"], actitudes: ["Innovación","Rigor científico","Visión aplicada","Trabajo en equipo"], porque: "Combinas interés científico con visión de impacto real." }
  ],
  C: [
    { nombre: "Medicina", universidades: ["UABC"], descripcion: "Diagnostica, trata y previene enfermedades.", materias: ["Anatomía","Fisiología","Farmacología","Clínica","Cirugía"], actitudes: ["Empatía","Responsabilidad","Disciplina","Vocación de servicio"], porque: "Tu interés en salud y en ayudar a las personas hacen de medicina tu vocación natural." },
    { nombre: "Psicología", universidades: ["UABC","IBERO"], descripcion: "Estudia el comportamiento humano y los procesos mentales.", materias: ["Psicología Clínica","Neuropsicología","Psicología Social","Terapia","Investigación"], actitudes: ["Empatía","Escucha activa","Paciencia","Análisis emocional"], porque: "Tu sensibilidad hacia las personas y tu motivación por comprender el comportamiento definen este perfil." },
    { nombre: "Enfermería", universidades: ["UABC"], descripcion: "Brinda cuidados integrales a pacientes.", materias: ["Anatomía","Farmacología","Cuidados Intensivos","Salud Pública","Ética Médica"], actitudes: ["Vocación de servicio","Paciencia","Trabajo bajo presión","Compasión"], porque: "Tu deseo de ayudar directamente a las personas en salud define este perfil." },
    { nombre: "Nutrición", universidades: ["UABC","IBERO"], descripcion: "Promueve la salud a través de la alimentación.", materias: ["Bioquímica Nutricional","Dietética","Fisiología","Salud Pública","Psicología Alimentaria"], actitudes: ["Disciplina","Empatía","Interés por la salud","Comunicación"], porque: "Tu interés en salud y bienestar te orienta hacia la nutrición preventiva." }
  ],
  D: [
    { nombre: "Administración de Empresas", universidades: ["ITT","UABC","IBERO"], descripcion: "Planea, organiza y dirige recursos organizacionales.", materias: ["Finanzas","Marketing","Recursos Humanos","Estrategia","Contabilidad"], actitudes: ["Liderazgo","Toma de decisiones","Comunicación","Visión estratégica"], porque: "Tu afinidad con negocios y liderazgo hacen de esta carrera tu entorno natural." },
    { nombre: "Finanzas", universidades: ["UABC","IBERO"], descripcion: "Gestiona dinero, inversiones y riesgos financieros.", materias: ["Mercados Financieros","Inversiones","Matemáticas Financieras","Economía","Contabilidad"], actitudes: ["Análisis numérico","Responsabilidad","Visión de largo plazo","Ética"], porque: "Tu perfil analítico y de negocios se alinea con la gestión inteligente del dinero." },
    { nombre: "Marketing", universidades: ["UABC","IBERO"], descripcion: "Crea estrategias para conectar productos con el mercado.", materias: ["Comportamiento del Consumidor","Marketing Digital","Publicidad","Investigación de Mercados","Branding"], actitudes: ["Creatividad","Comunicación","Empatía con el cliente","Pensamiento estratégico"], porque: "Tu habilidad de comunicar e interés en negocios te posicionan en marketing." }
  ],
  E: [
    { nombre: "Derecho", universidades: ["UABC","IBERO"], descripcion: "Estudia leyes para defender derechos y resolver conflictos.", materias: ["Derecho Civil","Derecho Penal","Derecho Constitucional","Amparo","Ética Jurídica"], actitudes: ["Argumentación","Justicia","Lectura crítica","Comunicación oral"], porque: "Tu interés en justicia y capacidad argumentativa son la base del Derecho." },
    { nombre: "Criminología", universidades: ["UABC"], descripcion: "Analiza causas y prevención del crimen.", materias: ["Criminalística","Psicología Criminal","Derecho Penal","Victimología","Investigación Forense"], actitudes: ["Observación","Pensamiento crítico","Justicia","Responsabilidad social"], porque: "Tu interés en el sistema social y la justicia se combina con análisis en criminología." },
    { nombre: "Sociología", universidades: ["UABC"], descripcion: "Estudia estructuras sociales y fenómenos colectivos.", materias: ["Teoría Social","Métodos de Investigación","Sociología Política","Estadística Social","Antropología"], actitudes: ["Empatía social","Pensamiento crítico","Curiosidad","Compromiso comunitario"], porque: "Tu sensibilidad social y deseo de entender la sociedad apuntan a sociología." }
  ],
  F: [
    { nombre: "Ciencias de la Comunicación", universidades: ["UABC","IBERO"], descripcion: "Analiza y produce mensajes para medios de comunicación.", materias: ["Periodismo","Producción Audiovisual","Comunicación Organizacional","Medios Digitales","Semiótica"], actitudes: ["Expresión verbal","Creatividad","Curiosidad","Adaptabilidad"], porque: "Tu facilidad para comunicar y tu interés en medios define tu vocación." },
    { nombre: "Docencia / Pedagogía", universidades: ["UABC","IBERO"], descripcion: "Forma personas a través de experiencias educativas.", materias: ["Didáctica","Psicología Educativa","Planeación Curricular","Evaluación","Tecnología Educativa"], actitudes: ["Paciencia","Vocación","Comunicación","Creatividad pedagógica"], porque: "Tu gusto por explicar y enseñar es la señal más clara de vocación docente." }
  ],
  G: [
    { nombre: "Diseño Gráfico", universidades: ["UABC","IBERO"], descripcion: "Crea soluciones visuales para comunicar mensajes.", materias: ["Diseño Editorial","Identidad Visual","Ilustración","Diseño Digital","Fotografía"], actitudes: ["Creatividad","Atención al detalle","Estética","Comunicación visual"], porque: "Tu perfil creativo y visual es ideal para transformar ideas en experiencias visuales." },
    { nombre: "Arquitectura", universidades: ["ITT","UABC","IBERO"], descripcion: "Diseña espacios habitables funcionales y estéticos.", materias: ["Diseño Arquitectónico","Estructuras","Urbanismo","Historia de la Arquitectura","Dibujo Técnico"], actitudes: ["Creatividad espacial","Precisión","Visión artística","Trabajo colaborativo"], porque: "Tu gusto por crear y tu pensamiento espacial te posicionan en arquitectura." },
    { nombre: "Animación Digital", universidades: ["UABC"], descripcion: "Crea personajes y mundos para cine, videojuegos y publicidad.", materias: ["Modelado 3D","Animación","Diseño de Personajes","Narrativa Visual","Motion Graphics"], actitudes: ["Creatividad","Paciencia","Narrativa visual","Curiosidad tecnológica"], porque: "Tu creatividad artística e interés tecnológico encajan en animación." }
  ],
  H: [
    { nombre: "Ingeniería Civil", universidades: ["ITT","UABC"], descripcion: "Diseña y construye infraestructura como puentes y edificios.", materias: ["Mecánica de Materiales","Hidráulica","Topografía","Estructuras","Geotecnia"], actitudes: ["Precisión","Responsabilidad","Pensamiento espacial","Liderazgo de proyectos"], porque: "Tu interés en construcción y sistemas físicos define la ingeniería civil." },
    { nombre: "Ingeniería Industrial", universidades: ["ITT","UABC"], descripcion: "Optimiza procesos productivos y sistemas organizacionales.", materias: ["Investigación de Operaciones","Logística","Calidad","Estadística","Ergonomía"], actitudes: ["Organización","Liderazgo","Análisis de procesos","Mejora continua"], porque: "Tu perfil organizacional y analítico te orienta a optimizar sistemas." },
    { nombre: "Mecatrónica", universidades: ["ITT","UABC"], descripcion: "Integra mecánica, electrónica e informática para sistemas automatizados.", materias: ["Robótica","Electrónica","Control Automático","Programación","Mecánica"], actitudes: ["Pensamiento multidisciplinario","Innovación","Precisión","Curiosidad técnica"], porque: "Tu interés en tecnología y sistemas físicos hace de mecatrónica tu carrera ideal." }
  ],
  I: [
    { nombre: "Psicología", universidades: ["UABC","IBERO"], descripcion: "Estudia el comportamiento y procesos mentales humanos.", materias: ["Psicología Clínica","Neuropsicología","Psicología Social","Terapia","Investigación"], actitudes: ["Empatía","Escucha activa","Paciencia","Análisis emocional"], porque: "Tu motivación por ayudar y comprender a las personas señala vocación psicológica." },
    { nombre: "Recursos Humanos", universidades: ["UABC","IBERO"], descripcion: "Gestiona el talento humano dentro de las organizaciones.", materias: ["Comportamiento Organizacional","Selección de Personal","Derecho Laboral","Capacitación","Liderazgo"], actitudes: ["Empatía","Comunicación","Liderazgo","Organización"], porque: "Tu gusto por trabajar con personas y tu habilidad organizacional encajan en RRHH." }
  ],
  J: [
    { nombre: "Matemáticas", universidades: ["UABC"], descripcion: "Investiga estructuras abstractas y desarrolla modelos matemáticos.", materias: ["Álgebra","Cálculo","Probabilidad","Topología","Análisis Numérico"], actitudes: ["Pensamiento abstracto","Precisión","Paciencia","Rigor lógico"], porque: "Tu mente analítica y tu disfrute de los problemas lógicos apuntan a matemáticas." },
    { nombre: "Estadística", universidades: ["UABC"], descripcion: "Analiza datos para extraer conclusiones y apoyar decisiones.", materias: ["Probabilidad","Inferencia Estadística","Regresión","R/Python","Muestreo"], actitudes: ["Análisis numérico","Precisión","Pensamiento crítico","Comunicación de datos"], porque: "Tu perfil analítico y tu gusto por patrones en datos te llevan a la estadística." },
    { nombre: "Economía", universidades: ["UABC","IBERO"], descripcion: "Analiza sistemas económicos para entender y mejorarlos.", materias: ["Microeconomía","Macroeconomía","Econometría","Finanzas Públicas","Teoría de Juegos"], actitudes: ["Pensamiento analítico","Visión sistémica","Curiosidad social","Rigor cuantitativo"], porque: "Tu combinación de análisis lógico e interés social define el perfil del economista." }
  ],
  K: [
    { nombre: "Filosofía", universidades: ["UABC","IBERO"], descripcion: "Reflexiona sobre el conocimiento, la ética y la sociedad.", materias: ["Lógica","Ética","Epistemología","Filosofía Política","Historia de la Filosofía"], actitudes: ["Pensamiento crítico","Curiosidad intelectual","Apertura mental","Rigor argumentativo"], porque: "Tu interés por valores y ética es el corazón de la filosofía." },
    { nombre: "Trabajo Social", universidades: ["UABC"], descripcion: "Interviene en situaciones de vulnerabilidad social.", materias: ["Política Social","Intervención Comunitaria","Derecho Social","Psicología","Metodología"], actitudes: ["Empatía","Compromiso social","Resiliencia","Liderazgo comunitario"], porque: "Tu sentido de justicia y deseo de servir te orienta al trabajo social." }
  ],
  L: [
    { nombre: "Orientación personalizada recomendada", universidades: [], descripcion: "Tu perfil sugiere explorar varias áreas con un orientador vocacional.", materias: [], actitudes: [], porque: "Las respuestas del área de control sugieren explorar más opciones con apoyo profesional." }
  ]
};

var COLORES_AREAS = {
  A:"#1a56db", B:"#059669", C:"#dc2626", D:"#d97706",
  E:"#7c3aed", F:"#0891b2", G:"#ea580c", H:"#16a34a",
  I:"#9333ea", J:"#0e7490", K:"#b45309", L:"#64748b"
};

// ── PDF GENERATOR ─────────────────────────────────────────────────────────────
function generarHTMLPDF(resultado, datosUsuario) {
  var fecha = new Date().toLocaleDateString("es-MX", {
    year:"numeric", month:"long", day:"numeric"
  });

  var ranking_html = resultado.ranking.map(function(r, i) {
    var barra = Math.round(r.porcentaje);
    var color = COLORES_AREAS[r.area] || "#1a56db";
    return '<tr>' +
      '<td style="padding:6px 10px;font-size:12px;color:#0f172a;font-weight:'+(i===0?"700":"400")+'">'+(i+1)+'. '+r.nombre+'</td>' +
      '<td style="padding:6px 10px;width:200px">' +
        '<div style="background:#e8eeff;border-radius:4px;height:12px;overflow:hidden">' +
          '<div style="background:'+color+';height:100%;width:'+barra+'%;border-radius:4px"></div>' +
        '</div>' +
      '</td>' +
      '<td style="padding:6px 10px;font-size:12px;color:'+color+';font-weight:700;text-align:right">'+r.porcentaje+'%</td>' +
    '</tr>';
  }).join("");

  var materias_html = "";
  var actitudes_html = "";
  if (resultado.carrera_principal) {
    if (resultado.carrera_principal.materias) {
      materias_html = resultado.carrera_principal.materias.map(function(m) {
        return '<span style="display:inline-block;background:#eff6ff;border:1px solid #bfdbfe;color:#1a56db;padding:3px 10px;border-radius:20px;font-size:11px;margin:2px">'+m+'</span>';
      }).join(" ");
    }
    if (resultado.carrera_principal.actitudes) {
      actitudes_html = resultado.carrera_principal.actitudes.map(function(a) {
        return '<span style="display:inline-block;background:#f0fdf4;border:1px solid #bbf7d0;color:#059669;padding:3px 10px;border-radius:20px;font-size:11px;margin:2px">'+a+'</span>';
      }).join(" ");
    }
  }

  var nombre = datosUsuario ? datosUsuario.nombre : "Estudiante";
  var escuela = datosUsuario && datosUsuario.escuela ? datosUsuario.escuela : "—";
  var nivel = datosUsuario && datosUsuario.nivel_educativo ? datosUsuario.nivel_educativo : "—";
  var ciudad = datosUsuario && datosUsuario.ciudad ? datosUsuario.ciudad : "—";
  var carreraNombre = resultado.carrera_principal ? resultado.carrera_principal.nombre : "—";
  var carreraDesc = resultado.carrera_principal ? resultado.carrera_principal.descripcion : "";
  var carreraPorque = resultado.carrera_principal ? resultado.carrera_principal.porque : "";
  var unis = resultado.carrera_principal && resultado.carrera_principal.universidades
    ? resultado.carrera_principal.universidades.join(" · ") : "—";

  var html = '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">' +
    '<title>Resultados Vocacionales - ' + nombre + '</title>' +
    '<style>' +
    'body{font-family:Arial,sans-serif;margin:0;padding:0;background:#fff;color:#0f172a}' +
    '@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}' +
    '</style></head><body>' +

    // Header
    '<div style="background:linear-gradient(135deg,#0f172a 0%,#1a56db 100%);padding:32px 40px;color:white">' +
      '<div style="display:flex;justify-content:space-between;align-items:center">' +
        '<div>' +
          '<div style="font-size:11px;letter-spacing:2px;opacity:0.7;margin-bottom:6px">SISTEMA DE ORIENTACIÓN VOCACIONAL</div>' +
          '<div style="font-size:24px;font-weight:800">Reporte de Perfil Vocacional</div>' +
          '<div style="font-size:13px;opacity:0.8;margin-top:4px">ITT · UABC · IBERO — Tijuana, B.C.</div>' +
        '</div>' +
        '<div style="text-align:right;opacity:0.8;font-size:12px">' +
          '<div>'+fecha+'</div>' +
          '<div style="margin-top:4px">Equipo 5 — SCC-1002</div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    // Datos del estudiante
    '<div style="padding:24px 40px;background:#f8fafc;border-bottom:2px solid #e2e8f0">' +
      '<div style="font-size:11px;font-weight:700;color:#64748b;letter-spacing:1px;margin-bottom:12px">DATOS DEL ESTUDIANTE</div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px">' +
        '<div><div style="font-size:10px;color:#94a3b8">NOMBRE</div><div style="font-weight:700;font-size:14px">'+nombre+'</div></div>' +
        '<div><div style="font-size:10px;color:#94a3b8">INSTITUCIÓN</div><div style="font-weight:600;font-size:13px">'+escuela+'</div></div>' +
        '<div><div style="font-size:10px;color:#94a3b8">NIVEL</div><div style="font-weight:600;font-size:13px">'+nivel+'</div></div>' +
        '<div><div style="font-size:10px;color:#94a3b8">CIUDAD</div><div style="font-weight:600;font-size:13px">'+ciudad+'</div></div>' +
      '</div>' +
    '</div>' +

    '<div style="padding:32px 40px">' +

    // Perfil dominante
    '<div style="background:#eff6ff;border:2px solid #bfdbfe;border-radius:12px;padding:24px;margin-bottom:24px;text-align:center">' +
      '<div style="font-size:11px;font-weight:700;color:#64748b;letter-spacing:1.5px;margin-bottom:8px">TU PERFIL DOMINANTE</div>' +
      '<div style="font-size:28px;font-weight:800;color:#1a56db;margin-bottom:8px">'+resultado.area_nombre_mayor+'</div>' +
      '<div style="display:inline-block;background:#1a56db;color:white;font-size:32px;font-weight:700;padding:8px 32px;border-radius:50px">'+resultado.porcentaje_mayor+'%</div>' +
      '<div style="margin-top:12px;display:flex;justify-content:center;gap:24px">' +
        '<div style="text-align:center"><div style="font-size:10px;color:#94a3b8">2ª AFINIDAD</div><div style="font-weight:700;font-size:13px;color:#475569">'+resultado.area_nombre_segunda+'</div></div>' +
        '<div style="text-align:center"><div style="font-size:10px;color:#94a3b8">3ª AFINIDAD</div><div style="font-weight:700;font-size:13px;color:#475569">'+resultado.area_nombre_tercera+'</div></div>' +
      '</div>' +
    '</div>' +

    // Carrera recomendada
    '<div style="border:2px solid #e2e8f0;border-radius:12px;padding:24px;margin-bottom:24px">' +
      '<div style="font-size:11px;font-weight:700;color:#64748b;letter-spacing:1.5px;margin-bottom:12px">CARRERA RECOMENDADA</div>' +
      '<div style="font-size:20px;font-weight:800;color:#0f172a;margin-bottom:8px">'+carreraNombre+'</div>' +
      '<div style="font-size:12px;color:#1a56db;font-weight:600;margin-bottom:12px">'+unis+'</div>' +
      '<div style="background:#eff6ff;border-left:4px solid #1a56db;padding:12px 16px;border-radius:0 8px 8px 0;margin-bottom:12px;font-size:13px;color:#475569;line-height:1.6">'+carreraPorque+'</div>' +
      '<div style="font-size:13px;color:#475569;margin-bottom:16px">'+carreraDesc+'</div>' +
      (materias_html ? '<div style="margin-bottom:12px"><div style="font-size:11px;font-weight:700;color:#64748b;letter-spacing:1px;margin-bottom:6px">MATERIAS CLAVE</div>'+materias_html+'</div>' : '') +
      (actitudes_html ? '<div><div style="font-size:11px;font-weight:700;color:#64748b;letter-spacing:1px;margin-bottom:6px">ACTITUDES RECOMENDADAS</div>'+actitudes_html+'</div>' : '') +
    '</div>' +

    // Ranking
    '<div style="border:2px solid #e2e8f0;border-radius:12px;padding:24px;margin-bottom:24px">' +
      '<div style="font-size:11px;font-weight:700;color:#64748b;letter-spacing:1.5px;margin-bottom:16px">RANKING COMPLETO POR ÁREA</div>' +
      '<table style="width:100%;border-collapse:collapse">'+ranking_html+'</table>' +
    '</div>' +

    // Footer
    '<div style="text-align:center;padding:16px;background:#f8fafc;border-radius:8px;font-size:11px;color:#94a3b8">' +
      'Generado por el Sistema de Orientación Vocacional con Big Data — Equipo 5 — Inteligencia Artificial SCC-1002<br>' +
      'Instituto Tecnológico de Tijuana · '+fecha +
    '</div>' +

    '<div class="no-print" style="position:fixed;bottom:0;left:0;right:0;background:#0f172a;padding:14px 24px;display:flex;align-items:center;justify-content:space-between;z-index:999;box-shadow:0 -4px 20px rgba(0,0,0,0.3)">' +
    '<div style="color:rgba(255,255,255,0.7);font-size:13px">Vista previa de tu Reporte Vocacional</div>' +
    '<div style="display:flex;gap:10px">' +
      '<button onclick="window.close()" style="background:transparent;border:1.5px solid rgba(255,255,255,0.3);color:rgba(255,255,255,0.7);padding:9px 20px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit">Cerrar</button>' +
      '<button onclick="window.print()" style="background:#1a56db;border:none;color:#fff;padding:9px 24px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;box-shadow:0 2px 8px rgba(26,86,219,0.4)">Guardar como PDF</button>' +
    '</div>' +
  '</div>' +
  '<div style="height:60px" class="no-print"></div>' +
  '</body></html>';

  return html;
}

function abrirVistaPreviaPDF() {
  if (!_resultadoGuardado) {
    mostrarError("No hay resultados para descargar.");
    return;
  }
  var html = generarHTMLPDF(_resultadoGuardado, Estado.datosUsuario);
  var win = window.open("", "_blank", "width=860,height=720,scrollbars=yes,resizable=yes");
  if (!win) {
    mostrarError("Permite ventanas emergentes para ver el PDF.");
    return;
  }
  win.document.write(html);
  win.document.close();
}
// ── UTILIDADES ────────────────────────────────────────────────────────────────
function $(id) { return document.getElementById(id); }

function mostrarSeccion(nombre) {
  ["seccion-formulario","seccion-cargando","seccion-test","seccion-resultado"]
    .forEach(function(id) {
      var el = $(id);
      if (el) el.classList.toggle("oculto", id !== nombre);
    });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function mostrarError(msg) {
  var el = $("error-global");
  if (!el) { alert(msg); return; }
  el.textContent = msg;
  el.classList.remove("oculto");
  clearTimeout(el._t);
  el._t = setTimeout(function() { el.classList.add("oculto"); }, 6000);
}


function setMsg(msg) {
  var el = $("msg-cargando");
  if (el) el.textContent = msg;
}

async function cargarPreguntas() {
  var res = await fetch("./preguntas.json");
  if (!res.ok) throw new Error("No se pudo cargar preguntas.json");
  Estado.preguntas = await res.json();
}

// ── INIT ──────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async function() {
  try { await cargarPreguntas(); }
  catch (err) { mostrarError("Error cargando preguntas: " + err.message); }

  setTimeout(function() { iniciarAvatar("avatar-inicio"); }, 600);

  var form = $("form-inicio");
  if (form) {
    form.addEventListener("submit", async function(e) {
      e.preventDefault();
      await manejarFormulario(form);
    });
  }

  if ($("btn-anterior"))     $("btn-anterior").addEventListener("click", irAnterior);
  if ($("btn-siguiente"))    $("btn-siguiente").addEventListener("click", irSiguiente);
  if ($("btn-finalizar"))    $("btn-finalizar").addEventListener("click", procesarResultados);
  if ($("btn-reiniciar"))    $("btn-reiniciar").addEventListener("click", reiniciar);
  if ($("btn-descargar-pdf")) $("btn-descargar-pdf").addEventListener("click", abrirVistaPreviaPDF);

  var likertBox = document.querySelector(".likert-opciones");
  if (likertBox) {
    likertBox.addEventListener("click", function(e) {
      var btn = e.target.closest(".opcion-likert");
      if (btn) seleccionarRespuesta(parseInt(btn.dataset.valor));
    });
  }

});


// ── FORMULARIO ────────────────────────────────────────────────────────────────
async function manejarFormulario(form) {
  var btn = form.querySelector('button[type="submit"]');
  if (btn) btn.disabled = true;

  var datos = {
    nombre:          form.nombre.value.trim(),
    sexo:            form.sexo.value,
    edad:            parseInt(form.edad.value) || null,
    ciudad:          form.ciudad.value.trim(),
    estado:          form.estado.value.trim(),
    escuela:         form.escuela.value.trim(),
    nivel_educativo: form.nivel_educativo.value,
    grado:           form.grado.value.trim(),
    primera_opcion:  form.primera_opcion.value.trim(),
    segunda_opcion:  form.segunda_opcion.value.trim(),
  };

  if (!datos.nombre || datos.nombre.length < 2) {
    mostrarError("Por favor ingresa tu nombre completo.");
    if (btn) btn.disabled = false;
    return;
  }

  Estado.datosUsuario = datos;

  mostrarSeccion("seccion-cargando");
  setMsg("Registrando usuario...");

  try {
    var resp = await crearUsuario(datos);
    Estado.usuarioId    = resp.usuario_id;
    Estado.tiempoInicio = Date.now();

    if (!Estado.preguntas.length) {
      setMsg("Cargando preguntas...");
      await cargarPreguntas();
    }

    Estado.indice     = 0;
    Estado.respuestas = {};
    mostrarSeccion("seccion-test");
    renderizarPregunta();
    avatarIniciarTest();

  } catch (err) {
    mostrarError("Error al registrar: " + err.message);
    mostrarSeccion("seccion-formulario");
  } finally {
    if (btn) btn.disabled = false;
  }
}

// ── TEST ──────────────────────────────────────────────────────────────────────
function renderizarPregunta() {
  var total = Estado.preguntas.length;
  var idx   = Estado.indice;
  if (idx < 0 || idx >= total) return;

  var p = Estado.preguntas[idx];
  Estado.tiempoPreguntaInicio = Date.now();

  if ($("num-pregunta"))   $("num-pregunta").textContent   = "Pregunta " + (idx+1) + " de " + total;
  if ($("texto-pregunta")) $("texto-pregunta").textContent = p.texto;
  if ($("area-pregunta"))  $("area-pregunta").textContent  = "Área: " + (AREA_NOMBRES[p.area] || p.area);

  var pct = ((idx+1)/total)*100;
  if ($("barra-progreso")) $("barra-progreso").style.width = pct + "%";
  if ($("texto-progreso")) $("texto-progreso").textContent = Math.round(pct) + "%";

  var previo = Estado.respuestas[p.id];
  document.querySelectorAll(".opcion-likert").forEach(function(b) {
    b.classList.toggle("seleccionado", parseInt(b.dataset.valor) === previo);
  });

  var ultima = idx === total - 1;
  if ($("btn-anterior"))  $("btn-anterior").disabled = idx === 0;
  if ($("btn-siguiente")) $("btn-siguiente").classList.toggle("oculto", ultima);
  if ($("btn-finalizar")) $("btn-finalizar").classList.toggle("oculto", !ultima);
}

async function seleccionarRespuesta(valor) {
  var p    = Estado.preguntas[Estado.indice];
  var seg  = Math.round((Date.now() - Estado.tiempoPreguntaInicio) / 1000);
  var prev = Estado.respuestas[p.id] !== undefined;
  Estado.respuestas[p.id] = valor;

  document.querySelectorAll(".opcion-likert").forEach(function(b) {
    b.classList.toggle("seleccionado", parseInt(b.dataset.valor) === valor);
  });

  if (Estado.usuarioId) {
    guardarRespuesta({
      usuario_id: Estado.usuarioId, numero_pregunta: p.id,
      area: p.area, respuesta: valor,
      tiempo_pregunta: seg, cambio_respuesta: prev,
    }).catch(function(e) { console.warn(e.message); });
  }
}

function irSiguiente() {
  var p = Estado.preguntas[Estado.indice];
  if (Estado.respuestas[p.id] === undefined) {
    mostrarError("Selecciona una opción antes de continuar.");
    return;
  }
  Estado.indice++;
  renderizarPregunta();
}

function irAnterior() {
  if (Estado.indice > 0) { Estado.indice--; renderizarPregunta(); }
}

// ── CÁLCULO ───────────────────────────────────────────────────────────────────
function calcularResultadoLocal() {
  var puntajes = {}, conteos = {};
  Estado.preguntas.forEach(function(p) {
    var raw = Estado.respuestas[p.id];
    if (raw === undefined) return;
    var val = (p.id >= 211 && p.id <= 220) ? 6 - raw : raw;
    if (p.area !== "L") {
      puntajes[p.area] = (puntajes[p.area]||0) + val;
      conteos[p.area]  = (conteos[p.area] ||0) + 1;
    }
  });

  var porcentajes = {};
  Object.keys(puntajes).forEach(function(a) {
    porcentajes[a] = parseFloat(((puntajes[a]/conteos[a]/5)*100).toFixed(1));
  });

  var ranking = Object.entries(porcentajes)
    .sort(function(a,b){ return b[1]-a[1]; })
    .map(function(e) {
      return { area:e[0], nombre:AREA_NOMBRES[e[0]]||e[0], porcentaje:e[1], carreras:CARRERAS_DB[e[0]]||[], color:COLORES_AREAS[e[0]]||"#1a56db" };
    });

  var respL = Estado.preguntas.filter(function(p){ return p.area==="L"; })
    .map(function(p){ return Estado.respuestas[p.id]; })
    .filter(function(v){ return v!==undefined; });
  var promedioL = respL.length ? respL.reduce(function(a,b){return a+b;},0)/respL.length : 0;

  var r0=ranking[0]||{}, r1=ranking[1]||{}, r2=ranking[2]||{};
  return {
    ranking: ranking,
    area_mayor: r0.area||null,
    area_segunda: r1.area||null,
    area_tercera: r2.area||null,
    area_menor: ranking.length ? ranking[ranking.length-1].area : null,
    porcentaje_mayor: r0.porcentaje||0,
    carrera_principal: r0.carreras && r0.carreras[0] ? r0.carreras[0] : null,
    area_nombre_mayor:   AREA_NOMBRES[r0.area]||"",
    area_nombre_segunda: AREA_NOMBRES[r1.area]||"",
    area_nombre_tercera: AREA_NOMBRES[r2.area]||"",
    consistencia_ok: promedioL <= 2.5,
  };
}

// ── PROCESAR RESULTADOS ───────────────────────────────────────────────────────
async function procesarResultados() {
  var p = Estado.preguntas[Estado.indice];
  if (Estado.respuestas[p.id] === undefined) {
    mostrarError("Selecciona una opción para la última pregunta.");
    return;
  }

  mostrarSeccion("seccion-cargando");
  setMsg("Calculando tu perfil vocacional...");

  try {
    var tiempo = Math.round((Date.now() - Estado.tiempoInicio) / 1000);
    var res    = calcularResultadoLocal();

    _resultadoGuardado = res;


    if (Estado.usuarioId) {
      finalizarUsuario(Estado.usuarioId, tiempo).catch(function(e){ console.warn(e.message); });
      guardarResultado({
        usuario_id:       Estado.usuarioId,
        area_mayor:       res.area_mayor,
        area_menor:       res.area_menor,
        ranking_areas:    res.ranking.map(function(r){ return {area:r.area,nombre:r.nombre,porcentaje:r.porcentaje}; }),
        carrera_sugerida: res.carrera_principal ? res.carrera_principal.nombre : null,
        porcentaje:       res.porcentaje_mayor,
      }).catch(function(e){ console.warn(e.message); });
    }

    mostrarSeccion("seccion-resultado");
    renderizarResultados(res);

    setTimeout(function() { hablarResultadosAudio(); }, 500);

  } catch (err) {
    mostrarError("Error calculando resultados: " + err.message);
    mostrarSeccion("seccion-test");
  }
}

// ── RENDERIZAR RESULTADOS ─────────────────────────────────────────────────────
function renderizarResultados(r) {
  if ($("area-dominante"))   $("area-dominante").textContent   = r.area_nombre_mayor   || "—";
  if ($("area-segunda"))     $("area-segunda").textContent     = r.area_nombre_segunda || "—";
  if ($("area-tercera"))     $("area-tercera").textContent     = r.area_nombre_tercera || "—";
  if ($("porcentaje-mayor")) $("porcentaje-mayor").textContent = r.porcentaje_mayor + "%";

  // Tiempo empleado
  if ($("tiempo-empleado") && Estado.tiempoInicio) {
    var seg = Math.round((Date.now() - Estado.tiempoInicio) / 1000);
    var min = Math.floor(seg / 60), s = seg % 60;
    $("tiempo-empleado").textContent = min + "m " + s + "s";
  }

  // Actualizar burbuja del avatar
  var burbuja = $("burbuja-resultado");
  if (burbuja && r.area_nombre_mayor) {
    var carreraNombre = r.carrera_principal ? r.carrera_principal.nombre : "una carrera ideal";
    burbuja.innerHTML =
      "¡Excelente! Tu perfil dominante es <strong>" + r.area_nombre_mayor + "</strong> con un " +
      "<strong>" + r.porcentaje_mayor + "%</strong> de afinidad.<br><br>" +
      "Te recomiendo explorar <strong>" + carreraNombre + "</strong> como primera opción.";
  }

  // Carrera principal detallada
  var topCarrera = r.carrera_principal;
  var elDet = $("carrera-detalle");
  if (elDet && topCarrera) {
    var unis = topCarrera.universidades && topCarrera.universidades.length > 0
      ? topCarrera.universidades.map(function(u) {
          var cls = u==="ITT"?"uni-itt-r":u==="UABC"?"uni-uabc-r":"uni-ibero-r";
          return '<span class="uni-tag-res '+cls+'">'+u+'</span>';
        }).join("")
      : '<span class="uni-tag-res" style="border-color:#94a3b8;color:#64748b">Consultar disponibilidad</span>';

    var mats = topCarrera.materias && topCarrera.materias.length > 0
      ? topCarrera.materias.map(function(m){ return '<span class="tag-item">'+m+'</span>'; }).join("") : "";
    var acts = topCarrera.actitudes && topCarrera.actitudes.length > 0
      ? topCarrera.actitudes.map(function(a){ return '<span class="tag-item tag-actitud">'+a+'</span>'; }).join("") : "";

    elDet.innerHTML =
      '<div class="carrera-nombre-top">' + topCarrera.nombre + '</div>' +
      '<div class="carrera-unis">' + unis + '</div>' +
      '<p class="carrera-porque"><strong>¿Por qué esta carrera?</strong><br>' + topCarrera.porque + '</p>' +
      '<p class="carrera-desc">' + topCarrera.descripcion + '</p>' +
      (mats ? '<div class="carrera-seccion"><div class="carrera-seccion-titulo">Materias clave</div><div class="tags-grid">'+mats+'</div></div>' : '') +
      (acts ? '<div class="carrera-seccion"><div class="carrera-seccion-titulo">Actitudes recomendadas</div><div class="tags-grid">'+acts+'</div></div>' : '');
  }

  // Otras carreras
  var elOtras = $("otras-carreras");
  if (elOtras && r.ranking[0] && r.ranking[0].carreras) {
    var otras = r.ranking[0].carreras.slice(1);
    elOtras.innerHTML = otras.length > 0
      ? otras.map(function(c) {
          var unis2 = c.universidades && c.universidades.length > 0 ? c.universidades.join(" · ") : "Consultar";
          return '<div class="otra-carrera-card"><div class="otra-carrera-nombre">'+c.nombre+'</div>' +
            '<div class="otra-carrera-uni">'+unis2+'</div>' +
            '<p class="otra-carrera-desc">'+c.descripcion+'</p></div>';
        }).join("")
      : '<p style="color:var(--text-muted);font-size:14px">No hay más carreras en esta área.</p>';
  }

  dibujarGrafica(r.ranking);

  // Ranking con animación
  var elR = $("ranking-areas");
  if (elR) {
    elR.innerHTML = r.ranking.map(function(item) {
      return '<div class="ranking-item">' +
        '<div class="ranking-label"><span class="ranking-area-nombre">'+item.nombre+'</span><span class="ranking-pct">'+item.porcentaje+'%</span></div>' +
        '<div class="ranking-barra-bg"><div class="ranking-barra-fill" style="width:0%;background:'+item.color+'" data-target="'+item.porcentaje+'"></div></div>' +
      '</div>';
    }).join("");
    setTimeout(function() {
      document.querySelectorAll(".ranking-barra-fill").forEach(function(el) {
        el.style.width = el.dataset.target + "%";
      });
    }, 150);
  }

  // Consistencia
  var elCons = $("consistencia");
  if (elCons) {
    elCons.innerHTML = r.consistencia_ok
      ? '<span class="consistencia-ok">Perfil consistente</span> — Tus respuestas muestran coherencia interna.'
      : '<span class="consistencia-alerta">Revisar consistencia</span> — Te recomendamos hablar con un orientador.';
  }

  // Actualizar badge historial
}

function dibujarGrafica(ranking) {
  var canvas = $("grafica-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var top = ranking.slice(0, 6);
  var W = canvas.width  = canvas.offsetWidth || 600;
  var H = canvas.height = 280;
  ctx.clearRect(0, 0, W, H);

  var padL=36, padR=20, padT=28, padB=64;
  var gW = W-padL-padR, gH = H-padT-padB;
  var bW = Math.floor(gW/top.length) - 14;

  for (var g=0; g<=5; g++) {
    var gy = padT + gH - (g/5)*gH;
    ctx.strokeStyle = "rgba(26,86,219,0.07)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL,gy); ctx.lineTo(W-padR,gy); ctx.stroke();
    ctx.fillStyle = "#94a3b8"; ctx.font = "10px monospace"; ctx.textAlign = "right";
    ctx.fillText((g*20)+"%", padL-6, gy+4);
  }

  top.forEach(function(item, i) {
    var x  = padL + i*(gW/top.length) + 7;
    var bH = (item.porcentaje/100)*gH;
    var y  = padT + gH - bH;

    var grad = ctx.createLinearGradient(x, y, x, padT+gH);
    grad.addColorStop(0, item.color);
    grad.addColorStop(1, item.color + "44");
    ctx.fillStyle = grad;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, bW, bH, [6,6,0,0]);
    else ctx.rect(x, y, bW, bH);
    ctx.fill();

    ctx.fillStyle = item.color; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
    ctx.fillText(item.porcentaje+"%", x+bW/2, y-7);

    ctx.fillStyle = "#475569"; ctx.font = "10px sans-serif";
    var palabras = item.nombre.split(" ");
    ctx.fillText(palabras.slice(0,2).join(" "), x+bW/2, H-padB+16);
    if (palabras.length > 2) ctx.fillText(palabras.slice(2).join(" "), x+bW/2, H-padB+28);
  });
  ctx.textAlign = "left";
}

function hablarResultadosAudio() {
  if (!_resultadoGuardado) return;
  var area    = _resultadoGuardado.area_nombre_mayor || "tu área dominante";
  var carrera = _resultadoGuardado.carrera_principal
    ? (_resultadoGuardado.carrera_principal.nombre || "una carrera recomendada")
    : "una carrera recomendada";
  var texto =
    "Excelente trabajo. Ya tengo tu perfil vocacional completo. " +
    "Tu área dominante es " + area + ". " +
    "Y tu carrera recomendada principal es " + carrera + ". " +
    "A continuación te mostraré más opciones compatibles.";
  avatarHablar(texto);
}

function reiniciar() {
  Estado.usuarioId    = null;
  Estado.respuestas   = {};
  Estado.indice       = 0;
  Estado.tiempoInicio = null;
  Estado.datosUsuario = null;
  _resultadoGuardado  = null;
  if (typeof Avatar !== "undefined" && Avatar.apps && Avatar.apps["avatar-resultado"]) {
    try { Avatar.apps["avatar-resultado"].destroy(true); } catch(e){}
    delete Avatar.apps["avatar-resultado"];
    delete Avatar.models["avatar-resultado"];
  }
  var canvas = $("avatar-resultado");
  if (canvas) canvas.style.display = "";
  var form = $("form-inicio");
  if (form) form.reset();
  mostrarSeccion("seccion-formulario");
}

// ── MODAL PDF ─────────────────────────────────────────────────────────────────
function cerrarModalPDF() {
  var modal = document.getElementById('modal-pdf');
  if (modal) modal.classList.add('oculto');
  document.body.style.overflow = '';
}

function imprimirPDF() {
  var iframe = document.getElementById('pdf-iframe');
  if (iframe && iframe.contentWindow) {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  } else {
    window.print();
  }
}