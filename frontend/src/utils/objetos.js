// Recorre las claves del borrador y devuelve las que tienen un valor distinto
// al original según la comparación estricta.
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
