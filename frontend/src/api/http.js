// Centraliza la URL base, el transporte con fetch y el acceso a la cookie CSRF.
const API_URL = "http://localhost:8000";

// Clase para manejar los errores HTTP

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

// Petición asíncrona a una ruta relativa de la API. opciones contiene los
// ajustes de fetch y puede sobrescribir sus valores predeterminados.
// Resuelve con el JSON interpretado o con null si recibe 204. Rechaza ante
// errores de red, estados HTTP sin éxito o un cuerpo que no se pueda leer como JSON.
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

// Devuelve la promesa de GET /csrf/, que resuelve con el objeto del mensaje
// de confirmación. El navegador recibe el token por Set-Cookie.
function obtenerCSRF() {
  return realizarPeticion("/csrf/");
}

export { ErrorHTTP, realizarPeticion, obtenerCookie, obtenerCSRF };
