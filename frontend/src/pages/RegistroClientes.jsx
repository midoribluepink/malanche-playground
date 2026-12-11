import { useState, useEffect } from "react";
import TablaClientes from "../components/TablaClientes";
import FormularioCliente from "../components/FormularioCliente";
import { obtenerClientes, crearCliente } from "../api/clientes";

// Página sin props que coordina la carga y el registro. Devuelve la interfaz
// de gestión y mantiene la lista compartida entre el formulario y la tabla.
function RegistroClientes() {
  // clientes contiene la lista del servidor y las altas confirmadas.
  // cargando distingue la espera inicial de una lista vacía.
  // error guarda el mensaje de fallo de la carga inicial, o null.
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // El efecto carga la lista al montar la página. El arreglo vacío indica que
  // no depende de props ni de valores de estado que requieran repetir la carga.
  useEffect(() => {
    // Tarea asíncrona sin argumentos. Su promesa se resuelve con undefined
    // tanto al actualizar la lista como al capturar un fallo y mostrarlo.
    async function cargarClientes() {
      try {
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

  // Callback asíncrono que recibe los datos del formulario. Al confirmar el
  // servidor el alta, añade el objeto devuelto a la lista y resuelve con
  // undefined. Si la API falla, deja que el formulario reciba el rechazo.
  async function agregarCliente(datosCliente) {
    const clienteRegistrado = await crearCliente(datosCliente);

    // La función recibe la lista más reciente y devuelve el siguiente estado.
    setClientes((anteriores) => [...anteriores, clienteRegistrado]);
  }

  // El formulario recibe la operación de alta y la tabla recibe la lista.
  // Ambos se muestran solo después de completar correctamente la carga inicial.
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
