document.addEventListener("DOMContentLoaded", function () {

  let data = JSON.parse(localStorage.getItem("resultados"));

  if (!data || !data.prediccion) {
    document.getElementById("topCarreras").innerHTML = "No hay resultados";
    return;
  }

  let pred = data.prediccion;

  // ==========================
  // GRAFICA (Top 5 Áreas)
  // ==========================
  let topAreas = pred.ranking.slice(0, 5);

  let nombres = topAreas.map(a => a.nombre_area);
  let valores = topAreas.map(a => a.porcentaje);

  let colores = [
    "#4f46e5",
    "#22c55e",
    "#f59e0b",
    "#ef4444",
    "#06b6d4"
  ];

  let ctx = document.getElementById("grafica");

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: nombres,
      datasets: [{
        label: "Compatibilidad (%)",
        data: valores,
        backgroundColor: colores
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100
        }
      }
    }
  });

  // ==========================
  // LISTADO DE CARRERAS
  // ==========================
  let cont = document.getElementById("topCarreras");
  cont.innerHTML = "";

  let carreras = pred.carreras_recomendadas;

  if (!carreras || carreras.length === 0) {
    cont.innerHTML = "No se encontraron carreras recomendadas.";
    return;
  }

  carreras.forEach(c => {

    let div = document.createElement("div");
    div.className = "carrera-card";

    div.innerHTML = `
      <h2>${c.nombre}</h2>

      <p class="descripcion">${c.descripcion}</p>

      <h4>Universidades disponibles</h4>
      <ul>
        ${c.universidades.map(u => `<li>${u}</li>`).join("")}
      </ul>

      <h4>Materias clave</h4>
      <ul>
        ${c.materias.map(m => `<li>${m}</li>`).join("")}
      </ul>

      <h4>Actitudes recomendadas</h4>
      <ul>
        ${c.actitudes.map(a => `<li>${a}</li>`).join("")}
      </ul>

      <p><b>¿Por qué?</b> ${c.porque}</p>
    `;

    cont.appendChild(div);
  });

});

function reiniciar() {
  localStorage.clear();
  window.location = "test.html";
}