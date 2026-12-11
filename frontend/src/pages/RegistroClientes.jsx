import { useState, useEffect } from "react";
import TablaClientes from "../components/TablaClientes";
import FormularioCliente from "../components/FormularioCliente";
import { obtenerClientes, crearCliente } from "../api/clientes";

//Función que registra los clientes
function RegistroClientes() {
  // Se declaran los estados de la lista de clientes
  // un estado de error y uno que indica que la petición sigue en proceso
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Efecto que obtiene los clientes del servidor
  useEffect(() => {
    // Función que obtiene los clientes del servidor
    async function cargarClientes() {
      try {
        // obtenerClientes devuelve un arreglo con los clientes
        const datos = await obtenerClientes();
        setClientes(datos);
      } catch (error) {
        setError(error.message);
      } finally {
        setCargando(false);
      }
    }

    cargarClientes();
  }, []);

  async function agregarCliente(datosCliente) {
    const clienteRegistrado = await crearCliente(datosCliente);

    setClientes((anteriores) => [...anteriores, clienteRegistrado]);
  }

  return (
    <section>
      <h2>Gestión de clientes</h2>
      <h3>Registrar cliente</h3>
      {!cargando && !error && (
        <FormularioCliente onRegistrar={agregarCliente} />
      )}
      <p>Aquí se mostrarán los clientes registrados</p>
      {cargando && <p>Cargando...</p>}
      {error && <p>{error}</p>}
      {!cargando && !error && clientes.length === 0 && (
        <p>La lista está vacía</p>
      )}
      {!cargando && !error && clientes.length > 0 && (
        <>
          <TablaClientes clientes={clientes} />
          <h2>Cantidad de clientes</h2>
          <p>Total: {clientes.length}</p>
        </>
      )}
    </section>
  );
}

export default RegistroClientes;
