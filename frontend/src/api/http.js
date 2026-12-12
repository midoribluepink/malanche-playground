// Centraliza la URL base, el transporte con fetch y el acceso a la cookie CSRF.
const API_URL = "http://localhost:8000";

// Conserva el estado HTTP y el cuerpo de error que puede usar el formulario.

class ErrorHTTP extends Error {
  constructor(status, datos) {
    super(`Error HTTP: ${status}`);

    this.name = "ErrorHTTP";
    this.status = status;
    this.datos = datos;
  }

  esErrorCliente() {
    return 400 <= this.status && this.status <= 499;
  }

  esErrorServidor() {
    return 500 <= this.status && this.status <= 599;
  }
}

// Acepta una ruta relativa y opciones de fetch. Devuelve el JSON de las
// respuestas exitosas, o null para 204. Los estados de error producen un ErrorHTTP
// cuyo cuerpo queda en null si la respuesta no contiene JSON válido.
async function realizarPeticion(ruta, opciones = {}) {
  const url = API_URL + ruta;
  const respuesta = await fetch(url, {
    // Permite enviar cookies y que el navegador acepte las del backend
    // en peticiones entre puertos, sujeto a CORS y a la política de cookies.
    credentials: "include",
    ...opciones,
  });

  if (!respuesta.ok) {
    let datosError = null;
    try {
      datosError = await respuesta.json();
    } catch {
      datosError = null;
    }

    throw new ErrorHTTP(respuesta.status, datosError);
  }

  if (respuesta.status === 204) {
    return null;
  }

  const datosRespuesta = await respuesta.json();

  return datosRespuesta;
}

// Busca por nombre en las cookies visibles para JavaScript. Devuelve el
// valor tal como aparece en document.cookie, o null si no lo encuentra.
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

// Solicita que el backend configure la cookie CSRF mediante Set-Cookie.
function obtenerCSRF() {
  return realizarPeticion("/csrf/");
}

export { ErrorHTTP, realizarPeticion, obtenerCookie, obtenerCSRF };
