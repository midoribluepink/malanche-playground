import { useEffect, useState } from "react";
import { obtenerClientes } from "../api/clientes";
import { Link } from "react-router-dom";
import TablaClientes from "../components/TablaClientes";

function ListaClientes() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Carga el listado al montar la página. cargando permite distinguir la espera
  // de una respuesta exitosa con cero clientes.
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
      <Link to="/">Volver a inicio</Link>
      <h1>Lista de clientes</h1>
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

export default ListaClientes;
