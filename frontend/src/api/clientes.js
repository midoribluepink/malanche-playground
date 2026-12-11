import { obtenerCookie, obtenerCSRF, realizarPeticion } from "./http";

// Función que obtiene los clientes del servidor
async function obtenerClientes() {
  return await realizarPeticion("/clientes/");
}

async function crearCliente(datosCliente) {
  let token = obtenerCookie("csrftoken");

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
