import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { obtenerCliente } from "../api/clientes";

function GestionCliente() {
  const [cliente, setCliente] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // useParams extrae el segmento :id de la ruta /clientes/:id.
  const { id } = useParams();

  // Vuelve a consultar cuando cambia el ID y limpia los datos del cliente anterior
  // al iniciar la nueva petición.
  useEffect(() => {
    async function cargarCliente() {
      setCargando(true);
      setError(null);
      setCliente(null);

      try {
        const datos = await obtenerCliente(id);
        setCliente(datos);
      } catch (error) {
        setError(error.message);
      } finally {
        setCargando(false);
      }
    }

    cargarCliente();
  }, [id]);

  return (
    <section className="pagina" aria-labelledby="titulo-detalle">
      <header className="encabezado-pagina">
        <Link className="enlace-regreso" to="/clientes">
          <span aria-hidden="true">←</span> Volver a clientes
        </Link>
        <h1 id="titulo-detalle">Ficha del cliente</h1>
      </header>
      {cargando && <p className="estado" role="status">Cargando cliente…</p>}
      {error && <p className="estado estado-error" role="alert">{error}</p>}
      {!cargando && !error && cliente && (
        <dl className="panel ficha">
          <div>
            <dt>Nombre</dt>
            <dd>{cliente.nombre}</dd>
          </div>

          <div>
            <dt>Apellidos</dt>
            <dd>{cliente.apellidos}</dd>
          </div>

          <div>
            <dt>Edad</dt>
            <dd>{cliente.edad}</dd>
          </div>

          <div>
            <dt>Teléfono</dt>
            <dd>{cliente.telefono}</dd>
          </div>

          <div>
            <dt>Fecha de nacimiento</dt>
            <dd>{cliente.fecha_nacimiento}</dd>
          </div>

          <div>
            <dt>Fecha de Inicio</dt>
            <dd>{cliente.fecha_inicio}</dd>
          </div>

          <div>
            <dt>Género</dt>
            <dd>{cliente.genero}</dd>
          </div>

          <div>
            <dt>Teléfono de contacto</dt>
            <dd>{cliente.telefono_contacto}</dd>
          </div>

          <div>
            <dt>Suscripción</dt>
            <dd>{cliente.suscripcion}</dd>
          </div>

          <div>
            <dt>Correo electrónico</dt>
            <dd>{cliente.correo}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}

export default GestionCliente;
