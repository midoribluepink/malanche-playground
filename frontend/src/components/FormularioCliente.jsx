import { useState } from "react";

function FormularioCliente({ onRegistrar }) {
  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [edad, setEdad] = useState("");

  function registrarCliente(evento) {
    evento.preventDefault();
    const clienteNuevo = {
      nombre: nombre.trim(),
      apellidos: apellidos.trim(),
      edad: Number(edad),
    };

    onRegistrar(clienteNuevo);

    setNombre("");
    setApellidos("");
    setEdad("");

    console.log(clienteNuevo);
  }

  return (
    <form onSubmit={registrarCliente}>
      <label htmlFor="nombre">Nombre:</label>

      <input
        id="nombre"
        type="text"
        value={nombre}
        onChange={(evento) => setNombre(evento.target.value)}
        required
      />
      <label htmlFor="apellidos">Apellidos:</label>

      <input
        id="apellidos"
        type="text"
        value={apellidos}
        onChange={(evento) => setApellidos(evento.target.value)}
        required
      />
      <label htmlFor="edad">Edad:</label>

      <input
        id="edad"
        type="number"
        min={1}
        value={edad}
        onChange={(evento) => setEdad(evento.target.value)}
        required
      />

      <button type="submit">Registrar cliente</button>
    </form>
  );
}

export default FormularioCliente;
