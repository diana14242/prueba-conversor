
const btn = document.getElementById("btnConvertir");
const resultado = document.getElementById("resultado");
const errorMsg = document.getElementById("error");
const ctx = document.getElementById("grafico").getContext("2d");
let chart;

btn.addEventListener("click", async () => {
  const monto = document.getElementById("monto").value;
  const moneda = document.getElementById("moneda").value;

  if (!monto || monto <= 0) {
    resultado.textContent = "Ingrese un monto válido.";
    return;
  }

  let data;

  try {
 
    errorMsg.textContent = "";
    resultado.textContent = "Cargando...";

    const res = await fetch(`https://mindicador.cl/api/${moneda}`);
    if (!res.ok) throw new Error("Error al consultar la API");

    data = await res.json();

  } catch (error) {
    
    errorMsg.textContent = "⚠ Usando datos locales: " + error.message;

    const resLocal = await fetch("mindicador.json");
    const respaldo = await resLocal.json();

   
    data = {
      serie: [
        { valor: respaldo[moneda].valor, fecha: respaldo[moneda].fecha }
      ]
    };
  }

 
  const valorHoy = data.serie[0].valor;
  const conversion = (monto / valorHoy).toFixed(2);
  resultado.textContent = `${monto} CLP = ${conversion} ${moneda.toUpperCase()}`;

  
  if (data.serie.length > 1) {
    const ultimos10 = data.serie.slice(0, 10).reverse();
    const labels = ultimos10.map(d => new Date(d.fecha).toLocaleDateString("es-CL"));
    const valores = ultimos10.map(d => d.valor);

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: `Historial últimos 10 días (${moneda})`,
          data: valores,
          borderColor: "blue",
          backgroundColor: "rgba(0, 123, 255, 0.2)",
          tension: 0.2
        }]
      }
    });
  }
});
