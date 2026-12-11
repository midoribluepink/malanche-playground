// Define las operaciones de clientes y delega el transporte al módulo HTTP.
import { obtenerCookie, obtenerCSRF, realizarPeticion } from "./http";

// Operación asíncrona sin argumentos. Resuelve con la lista de clientes
// devuelta por la API. Los fallos de la petición se propagan al llamador.
async function obtenerClientes() {
  return await realizarPeticion("/clientes/");
}

// Operación asíncrona que recibe los datos del cliente y resuelve con el
// registro creado por el servidor. La promesa rechaza si falta el token
// después de solicitarlo o si falla alguna de las peticiones.
async function crearCliente(datosCliente) {
  let token = obtenerCookie("csrftoken");

  // Si csrftoken aún no es visible, se pide al backend que lo envíe como
  // cookie. Después se lee de nuevo para copiar su valor en X-CSRFToken.
  if (!token) {
    await obtenerCSRF();
    token = obtenerCookie("csrftoken");
  }

  if (!token) {
    throw new Error("No se puedo obtener el token CSRF");
  }

  const encabezados = {
    "Content-Type": "application/json",
    "X-CSRFToken": token,
  };

  const cuerpo = JSON.stringify(datosCliente);

  const clienteRegistrado = await realizarPeticion("/clientes/", {
    method: "POST",
    headers: encabezados,
    body: cuerpo,
  });

  return clienteRegistrado;
}

export { obtenerClientes, crearCliente };
