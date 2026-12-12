import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  obtenerCliente,
  eliminarCliente,
  actualizarCliente,
} from "../api/clientes";
import FormularioCliente from "../components/FormularioCliente";
import { prepararDatosCliente } from "../utils/clientes";
import { obtenerCambios } from "../utils/objetos";

function GestionCliente() {
  const [cliente, setCliente] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [confirmarEliminacion, setConfirmarEliminacion] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminacion, setErrorEliminacion] = useState(null);
  const [editando, setEditando] = useState(false);
  const [actualizacionExitosa, setActualizacionExitosa] = useState(false);
  const navegar = useNavigate();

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

  async function gestionarEliminacion() {
    if (eliminando) {
      return;
    }

    setEliminando(true);
    setErrorEliminacion(null);

    try {
      await eliminarCliente(id);
      // Reemplaza la entrada actual del historial para evitar volver a la ficha eliminada.
      navegar("/clientes", { replace: true });
    } catch (error) {
      setErrorEliminacion(error.message);
    } finally {
      setEliminando(false);
    }
  }

  async function guardarCambios(formulario) {
    // Compara con los mismos valores normalizados que recibió el formulario.
    const original = prepararDatosCliente(cliente);
    const cambios = obtenerCambios(original, formulario);

    // El formulario usa una cadena vacía y la API recibe null al borrar la fecha.
    if (cambios.fecha_nacimiento === "") {
      cambios.fecha_nacimiento = null;
    }

    if (Object.keys(cambios).length === 0) {
      return;
    } else {
      const clienteActualizado = await actualizarCliente(id, cambios);
      setCliente(clienteActualizado);
      setEditando(false);
      setActualizacionExitosa(true);
    }
  }

  return (
    <section className="pagina" aria-labelledby="titulo-detalle">
      <header className="encabezado-pagina">
        <Link className="enlace-regreso" to="/clientes">
          <span aria-hidden="true">←</span> Volver a clientes
        </Link>
        <h1 id="titulo-detalle">Ficha del cliente</h1>
      </header>

      {cargando && (
        <p className="estado" role="status">
          Cargando cliente…
        </p>
      )}

      {error && (
        <p className="estado estado-error" role="alert">
          {error}
        </p>
      )}

      {!cargando && !error && cliente && (
        <>
          {editando ? (
            <FormularioCliente
              modo="edicion"
              datosIniciales={prepararDatosCliente(cliente)}
              onEnviar={guardarCambios}
              onCancelar={() => setEditando(false)}
            />
          ) : (
            <>
              {actualizacionExitosa && (
                <p role="status" className="registro-exitoso">
                  Cliente actualizado correctamente.
                </p>
              )}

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

              <button
                className="boton boton-suave accion-ficha"
                type="button"
                onClick={() => {
                  setActualizacionExitosa(false);
                  setEditando(true);
                }}
              >
                Editar cliente
              </button>

              {!confirmarEliminacion && (
                <button
                  className="boton boton-alerta accion-ficha"
                  type="button"
                  onClick={() => setConfirmarEliminacion(true)}
                >
                  Eliminar cliente
                </button>
              )}

              {confirmarEliminacion && (
                <div className="confirmacion-eliminacion">
                  <p>
                    ¿Estás seguro de que deseas eliminar a este cliente? Esta
                    acción no se puede deshacer.
                  </p>

                  <button
                    className="boton boton-secundario"
                    type="button"
                    disabled={eliminando}
                    onClick={() => {
                      setConfirmarEliminacion(false);
                      setErrorEliminacion(null);
                    }}
                  >
                    Cancelar
                  </button>

                  <button
                    className="boton boton-peligro"
                    type="button"
                    disabled={eliminando}
                    onClick={gestionarEliminacion}
                  >
                    {eliminando ? "Eliminando..." : "Confirmar eliminación"}
                  </button>
                </div>
              )}

              {errorEliminacion && (
                <p role="alert" className="error-general">
                  {errorEliminacion}
                </p>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
export default GestionCliente;
