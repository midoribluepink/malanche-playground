function separarErroresValidacion(datos) {
  const errores = {
    erroresCampos: {},
    erroresGenerales: [],
  };

  for (const [campo, mensajes] of Object.entries(datos)) {
    if (typeof mensajes !== "string" && !Array.isArray(mensajes)) {
      continue;
    }

    const mensajesArray = Array.isArray(mensajes) ? mensajes : [mensajes];

    if (["non_field_errors", "detail"].includes(campo)) {
      errores.erroresGenerales.push(...mensajesArray);
    } else {
      errores.erroresCampos[campo] = mensajesArray;
    }
  }

  return errores;
}

export { separarErroresValidacion };
