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
    <section className="pagina" aria-labelledby="titulo-lista">
      <header className="encabezado-pagina encabezado-con-accion">
        <h1 id="titulo-lista">Lista de clientes</h1>
        <Link className="boton" to="/clientes/registrar">Registrar cliente</Link>
      </header>
      {cargando && <p className="estado" role="status">Cargando clientes…</p>}
      {error && <p className="estado estado-error" role="alert">{error}</p>}
      {!cargando && !error && clientes.length === 0 && (
        <p className="estado">Todavía no hay clientes registrados.</p>
      )}
      {!cargando && !error && clientes.length > 0 && (
        <div className="panel panel-tabla">
          <p className="total-clientes">Total de clientes <strong>{clientes.length}</strong></p>
          <div className="tabla-desplazable">
            <TablaClientes clientes={clientes} />
          </div>
        </div>
      )}
    </section>
  );
}

export default ListaClientes;
