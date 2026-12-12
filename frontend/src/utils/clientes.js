// Selecciona los campos editables y convierte los valores nulos o ausentes
// en cadenas vacías para los controles del formulario.
function prepararDatosCliente(cliente) {
  return {
    nombre: cliente.nombre ?? "",
    apellidos: cliente.apellidos ?? "",
    telefono: cliente.telefono ?? "",
    fecha_nacimiento: cliente.fecha_nacimiento ?? "",
    fecha_inicio: cliente.fecha_inicio ?? "",
    genero: cliente.genero ?? "",
    telefono_contacto: cliente.telefono_contacto ?? "",
    suscripcion: cliente.suscripcion ?? "",
    correo: cliente.correo ?? "",
  };
}

export { prepararDatosCliente };
