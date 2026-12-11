import { useState } from "react";
import TablaClientes from "../components/TablaClientes";
import FormularioCliente from "../components/FormularioCliente";

function RegistroClientes() {
  const [clientes, setClientes] = useState([
    {
      id: 1,
      nombre: "Ana",
      apellidos: "García",
      edad: 24,
    },
    {
      id: 2,
      nombre: "Carlos",
      apellidos: "López",
      edad: 31,
    },
    {
      id: 3,
      nombre: "María",
      apellidos: "Martínez",
      edad: 28,
    },
    {
      id: 4,
      nombre: "Arturo",
      apellidos: "Saucedo",
      edad: 43,
    },
  ]);

  const [contadorId, setContadorId] = useState(5);

  function incrementarId() {
    setContadorId((anterior) => anterior + 1);
  }

  function agregarCliente(datosCliente) {
    const clienteNuevo = {
      ...datosCliente,
      id: contadorId,
    };

    setClientes((anteriores) => [...anteriores, clienteNuevo]);

    incrementarId();
  }

  return (
    <section>
      <h2>Gestión de clientes</h2>
      <p>Aquí se mostrarán los clientes registrados</p>
      <TablaClientes clientes={clientes} />
      <h2>Cantidad de clientes</h2>
      <p>Total: {clientes.length}</p>
      <h2>Agregar Cliente</h2>
      <FormularioCliente onRegistrar={agregarCliente} />
    </section>
  );
}

export default RegistroClientes;
