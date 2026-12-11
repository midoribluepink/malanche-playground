import { useState, useEffect } from "react";
import TablaClientes from "../components/TablaClientes";
import FormularioCliente from "../components/FormularioCliente";
import { obtenerClientes } from "../api/clientes";

function RegistroClientes() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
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

  return (
    <section>
      <h2>Gestión de clientes</h2>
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
