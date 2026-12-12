// Detecta los cambios entre dos objetos y regresa
// un objetos solo con los cambios
function obtenerCambios(original, modificacion) {
  const cambios = {};

  for (const [campo, valor] of Object.entries(modificacion)) {
    if (valor !== original[campo]) {
      cambios[campo] = valor;
    }
  }

  return cambios;
}

export { obtenerCambios };
