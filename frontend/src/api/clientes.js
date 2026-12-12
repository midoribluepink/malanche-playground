// Define las operaciones de clientes y delega el transporte al módulo HTTP.
import { realizarPeticion } from "./http";

// Consulta la lista completa de clientes
async function obtenerClientes() {
  return await realizarPeticion("/clientes/");
}

// Consulta el detalle con el ID que la página obtiene de la URL.
async function obtenerCliente(id) {
  return await realizarPeticion(`/clientes/${id}/`);
}

// Elimina un cliente de la base de datos
async function eliminarCliente(id) {
  return await realizarPeticion(`/clientes/${id}/`, {
    method: "DELETE",
  });
}

// PATCH envía los campos modificados y devuelve el registro actualizado.
async function actualizarCliente(id, datosCliente) {
  return await realizarPeticion(`/clientes/${id}/`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datosCliente),
  });
}

// Devuelve el registro creado por la API. El ID de la respuesta permite abrir el detalle.
async function crearCliente(datosCliente) {
  return await realizarPeticion("/clientes/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datosCliente),
  });
}

export {
  obtenerClientes,
  crearCliente,
  obtenerCliente,
  eliminarCliente,
  actualizarCliente,
};
