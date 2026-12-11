const API_URL = "http://localhost:8000";

async function realizarPeticion(ruta, opciones = {}) {
  const url = API_URL + ruta;
  const respuesta = await fetch(url, opciones);

  if (!respuesta.ok) {
    throw new Error(`Error HTTP: ${respuesta.status}`);
  }

  if (respuesta.status === 204) {
    return null;
  }

  const datosRespuesta = await respuesta.json();

  return datosRespuesta;
}

export { realizarPeticion };
