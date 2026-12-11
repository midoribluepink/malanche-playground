import { realizarPeticion } from "./http";

async function obtenerClientes() {
  return await realizarPeticion("/clientes/");
}

export { obtenerClientes };
