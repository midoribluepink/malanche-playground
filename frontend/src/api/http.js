const API_URL = "http://localhost:8000";

// Realiza peticiones HTTP al backend y procesa sus respuestas.
async function realizarPeticion(ruta, opciones = {}) {
  const url = API_URL + ruta;
  const respuesta = await fetch(url, {
    credentials: "include",
    ...opciones,
  });

  if (!respuesta.ok) {
    throw new Error(`Error HTTP: ${respuesta.status}`);
  }

  if (respuesta.status === 204) {
    return null;
  }

  const datosRespuesta = await respuesta.json();

  return datosRespuesta;
}

function obtenerCookie(nombre) {
  const listaCookies = document.cookie.split(";");
  const prefijo = nombre + "=";

  for (const cookie of listaCookies) {
    const cookieLimpia = cookie.trim();

    if (cookieLimpia.startsWith(prefijo)) {
      return cookieLimpia.slice(prefijo.length);
    }
  }

  return null;
}

function obtenerCSRF() {
  return realizarPeticion("/csrf/");
}

export { realizarPeticion, obtenerCookie, obtenerCSRF };
