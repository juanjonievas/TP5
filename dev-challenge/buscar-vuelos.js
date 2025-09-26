const fs = require("fs");


const data = JSON.parse(fs.readFileSync("./dataset.json", "utf8"));


function buscarOpciones(origen, presupuesto) {
  const resultados = [];


  const idas = origen ? data.filter(v => v.origin.toUpperCase() === origen.toUpperCase()) : data;

  idas.forEach(ida => {
    const vueltas = data.filter(
      v =>
        v.origin.toUpperCase() === ida.destination.toUpperCase() &&
        v.destination.toUpperCase() === (origen || ida.origin).toUpperCase() &&
        new Date(v.date) > new Date(ida.date)
    );

    vueltas.forEach(vuelta => {
      const total = ida.price + vuelta.price;
      if (!presupuesto || total <= presupuesto) {
        resultados.push({
          ida: {
            origin: ida.origin,
            destination: ida.destination,
            price: ida.price,
            availability: ida.availability,
            date: ida.date
          },
          vuelta: {
            origin: vuelta.origin,
            destination: vuelta.destination,
            price: vuelta.price,
            availability: vuelta.availability,
            date: vuelta.date
          },
          totalPrice: total,
          dias: Math.round((new Date(vuelta.date) - new Date(ida.date)) / (1000 * 60 * 60 * 24))
        });
      }
    });
  });

  return resultados.sort((a, b) => a.totalPrice - b.totalPrice);
}


if (require.main === module) {
  const args = process.argv.slice(2); 
  const origenInput = args[0] || "";     
  const presupuestoInput = parseFloat(args[1]) || undefined;

  const opciones = buscarOpciones(origenInput, presupuestoInput);

  if (opciones.length === 0) {
    console.log("No hay viajes dentro del presupuesto o desde el origen indicado.");
  } else {
    console.log(`Opciones de vuelos desde "${origenInput || 'cualquier origen'}":\n`);
    opciones.slice(0, 5).forEach(op => {
      console.log(
        `   Ida: ${op.ida.origin} → ${op.ida.destination} (${op.ida.date}, $${op.ida.price})\n` +
        `   Vuelta: ${op.vuelta.origin} → ${op.vuelta.destination} (${op.vuelta.date}, $${op.vuelta.price})\n` +
        `   Días: ${op.dias}\n` +
        `   Precio total: $${op.totalPrice.toFixed(2)}\n`
      );
    });
  }
}


module.exports = { buscarOpciones };

