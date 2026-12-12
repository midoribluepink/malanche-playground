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
    <section>
      <Link to="/clientes">Volver a la lista de clientes</Link>
      <h1>Gestión de cliente</h1>
      {cargando && <p>Cargando cliente...</p>}
      {error && <p role="alert">{error}</p>}
      {!cargando && !error && cliente && (
        <dl>
          <dt>Nombre</dt>
          <dd>{cliente.nombre}</dd>

          <dt>Apellidos</dt>
          <dd>{cliente.apellidos}</dd>

          <dt>Edad</dt>
          <dd>{cliente.edad}</dd>

          <dt>Teléfono</dt>
          <dd>{cliente.telefono}</dd>

          <dt>Fecha de nacimiento</dt>
          <dd>{cliente.fecha_nacimiento}</dd>

          <dt>Fecha de Inicio</dt>
          <dd>{cliente.fecha_inicio}</dd>

          <dt>Género</dt>
          <dd>{cliente.genero}</dd>

          <dt>Teléfono de contacto</dt>
          <dd>{cliente.telefono_contacto}</dd>

          <dt>Suscripción</dt>
          <dd>{cliente.suscripcion}</dd>

          <dt>Correo electrónico</dt>
          <dd>{cliente.correo}</dd>
        </dl>
      )}
    </section>
  );
}

export default GestionCliente;
