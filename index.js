const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors()); // permite que Angular y Expo accedan

app.get("/api/semaforo", async (req, res) => {
  const { lat, lon } = req.query;

  // 1. Pedir datos a OpenMeteo
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=windspeed_10m,precipitation`;
  const { data } = await axios.get(url);

  const viento = data.current.windspeed_10m; // km/h
  const lluvia = data.current.precipitation; // mm

  // 2. Aplicar reglas del semáforo
  let estado = "verde";
  let razones = [];

  if (viento > 50) {
    estado = "rojo";
    razones.push(`viento muy alto: ${viento} km/h`);
  } else if (viento > 30) {
    estado = "amarillo";
    razones.push(`viento moderado: ${viento} km/h`);
  }

  if (lluvia > 0) {
    estado = "rojo";
    razones.push(`está lloviendo: ${lluvia} mm`);
  }

  // 3. Devolver respuesta
  res.json({
    estado,
    razones,
    datos: { viento, lluvia },
  });
});

app.listen(3000, () => console.log("API corriendo en http://localhost:3000"));
