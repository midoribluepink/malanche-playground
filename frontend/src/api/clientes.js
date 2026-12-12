// Define las operaciones de clientes y delega el transporte al módulo HTTP.
import { obtenerCookie, obtenerCSRF, realizarPeticion } from "./http";

async function obtenerClientes() {
  return await realizarPeticion("/clientes/");
}

// Consulta el detalle con el ID que la página obtiene de la URL.
async function obtenerCliente(id) {
  return await realizarPeticion(`/clientes/${id}/`);
}

// Devuelve el registro creado por la API. El ID de la respuesta permite abrir el detalle.
async function crearCliente(datosCliente) {
  let token = obtenerCookie("csrftoken");

  // Si aún falta la cookie, se solicita al backend y se vuelve a leer para
  // enviar su valor en el encabezado X-CSRFToken del POST.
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

export { obtenerClientes, crearCliente, obtenerCliente };
