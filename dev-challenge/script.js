let dataset = [];
let todasOpciones = [];

// Cargar dataset y precalcular combinaciones ida-vuelta
fetch("dataset.json")
  .then(res => res.json())
  .then(data => {
    dataset = data.map(v => ({
      ...v,
      originUpper: v.origin.toUpperCase(),
      destinationUpper: v.destination.toUpperCase()
    }));

    todasOpciones = calcularOpciones(dataset);
    mostrarResultados(todasOpciones);
  })
  .catch(err => console.error("Error cargando dataset:", err));

// Calcula todas las combinaciones de ida y vuelta
function calcularOpciones(data) {
  const resultados = [];

  data.forEach(ida => {
    const vueltas = data.filter(
      v =>
        v.originUpper === ida.destinationUpper &&
        v.destinationUpper === ida.originUpper &&
        new Date(v.date) > new Date(ida.date)
    );

    vueltas.forEach(vuelta => {
      resultados.push({
        ida,
        vuelta,
        totalPrice: ida.price + vuelta.price,
        dias: Math.round((new Date(vuelta.date) - new Date(ida.date)) / (1000*60*60*24))
      });
    });
  });

  return resultados.sort((a, b) => a.totalPrice - b.totalPrice);
}

// Muestra los resultados en el DOM
function mostrarResultados(opciones) {
  const contenedor = document.getElementById("resultados");
  contenedor.innerHTML = "";

  if (opciones.length === 0) {
    contenedor.innerHTML = "<p style='text-align:center; font-weight:bold; color:#d9534f;'>No se encontró ningún vuelo con esos datos</p>";
    return;
  }

  opciones.slice(0, 20).forEach(op => { // mostrar top 20
    const div = document.createElement("div");
    div.classList.add("vuelo");
    div.innerHTML = `
      <p>Ida: ${op.ida.origin} → ${op.ida.destination} (${op.ida.date}, $${op.ida.price})</p>
      <p>Vuelta: ${op.vuelta.origin} → ${op.vuelta.destination} (${op.vuelta.date}, $${op.vuelta.price})</p>
      <p>Días: ${op.dias}</p>
      <p>Precio total: $${op.totalPrice.toFixed(2)}</p>
      <hr>
    `;
    contenedor.appendChild(div);
  });
}

// Función de filtrado
function aplicarFiltros() {
  const origenInput = document.getElementById("filtroOrigen").value.trim().toUpperCase();
  const destinoInput = document.getElementById("filtroDestino").value.trim().toUpperCase();
  const diasMin = parseInt(document.getElementById("filtroDiasMin").value);
  const diasMax = parseInt(document.getElementById("filtroDiasMax").value);
  const precioMin = parseFloat(document.getElementById("filtroPrecioMin").value);
  const precioMax = parseFloat(document.getElementById("filtroPrecioMax").value);

  const filtradas = todasOpciones.filter(op => {
    const matchOrigen = origenInput === "" || op.ida.originUpper.includes(origenInput);
    const matchDestino = destinoInput === "" || op.ida.destinationUpper.includes(destinoInput);
    const matchDias = (isNaN(diasMin) || op.dias >= diasMin) &&
                      (isNaN(diasMax) || op.dias <= diasMax);
    const matchPrecio = (isNaN(precioMin) || op.totalPrice >= precioMin) &&
                        (isNaN(precioMax) || op.totalPrice <= precioMax);

    return matchOrigen && matchDestino && matchDias && matchPrecio;
  });

  mostrarResultados(filtradas);
}

// Asegurar que el DOM esté cargado antes de agregar eventos
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnFiltrar").addEventListener("click", aplicarFiltros);
});


