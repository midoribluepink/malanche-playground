import { useState } from "react";
import { ErrorHTTP } from "../api/http";
import { separarErroresValidacion } from "../utils/errores";

// Los nombres de los controles coinciden con las claves del cuerpo JSON.
const FORMULARIO_INICIAL = {
  nombre: "",
  apellidos: "",
  telefono: "",
  fecha_nacimiento: "",
  fecha_inicio: "",
  genero: "",
  telefono_contacto: "",
  suscripcion: "",
  correo: "",
};

// Delega el alta en onRegistrar. Si esa función rechaza su promesa, el
// formulario conserva los datos escritos y muestra el error.
function FormularioCliente({ onRegistrar }) {
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);

  const [erroresCampos, setErroresCampos] = useState({});
  // El fieldset se deshabilita durante el envío. error contiene el mensaje general.
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  // Usa name para actualizar el campo editado y borrar solo el error de ese campo.
  function actualizarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));

    setErroresCampos((anteriores) => {
      const nuevosErrores = { ...anteriores };

      delete nuevosErrores[name];

      return nuevosErrores;
    });
  }

  // Intercepta el envío del navegador y espera la confirmación antes de vaciar el formulario.
  async function registrarCliente(evento) {
    evento.preventDefault();

    setEnviando(true);
    setError(null);
    setErroresCampos({});

    try {
      await onRegistrar(formulario);

      setFormulario(FORMULARIO_INICIAL);
    } catch (error) {
      // Un 400 con un cuerpo JSON de tipo objeto puede contener errores por campo.
      if (
        error instanceof ErrorHTTP &&
        error.status === 400 &&
        error.datos !== null &&
        typeof error.datos === "object" &&
        !Array.isArray(error.datos)
      ) {
        const { erroresCampos, erroresGenerales } = separarErroresValidacion(
          error.datos,
        );
        setErroresCampos(erroresCampos);

        if (erroresGenerales.length > 0) {
          setError(erroresGenerales.join(" "));
        } else if (Object.keys(erroresCampos).length === 0) {
          setError(error.message);
        }
      } else {
        setError(error.message);
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="panel formulario" onSubmit={registrarCliente}>
      {error && (
        <p className="error-general" role="alert">
          {error}
        </p>
      )}
      <fieldset disabled={enviando}>
        <div className="campo">
          <label htmlFor="nombre">Nombre:</label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            maxLength={100}
            aria-invalid={Boolean(erroresCampos.nombre)}
            value={formulario.nombre}
            onChange={actualizarCampo}
            required
          />
          {erroresCampos.nombre && (
            <p className="error-campo">{erroresCampos.nombre.join(" ")}</p>
          )}
        </div>

        <div className="campo">
          <label htmlFor="apellidos">Apellidos:</label>
          <input
            id="apellidos"
            name="apellidos"
            type="text"
            maxLength={150}
            aria-invalid={Boolean(erroresCampos.apellidos)}
            value={formulario.apellidos}
            onChange={actualizarCampo}
            required
          />
          {erroresCampos.apellidos && (
            <p className="error-campo">{erroresCampos.apellidos.join(" ")}</p>
          )}
        </div>

        <div className="campo">
          <label htmlFor="telefono">Teléfono:</label>
          <input
            id="telefono"
            type="tel"
            name="telefono"
            maxLength={20}
            aria-invalid={Boolean(erroresCampos.telefono)}
            value={formulario.telefono}
            onChange={actualizarCampo}
            required
          />
          {erroresCampos.telefono && (
            <p className="error-campo">{erroresCampos.telefono.join(" ")}</p>
          )}
        </div>

        <div className="campo">
          <label htmlFor="fecha_nacimiento">Fecha de nacimiento:</label>
          <input
            id="fecha_nacimiento"
            type="date"
            name="fecha_nacimiento"
            aria-invalid={Boolean(erroresCampos.fecha_nacimiento)}
            value={formulario.fecha_nacimiento}
            onChange={actualizarCampo}
            required
          />
          {erroresCampos.fecha_nacimiento && (
            <p className="error-campo">
              {erroresCampos.fecha_nacimiento.join(" ")}
            </p>
          )}
        </div>

        <div className="campo">
          <label htmlFor="fecha_inicio">Fecha de inicio:</label>
          <input
            id="fecha_inicio"
            type="date"
            name="fecha_inicio"
            aria-invalid={Boolean(erroresCampos.fecha_inicio)}
            value={formulario.fecha_inicio}
            onChange={actualizarCampo}
            required
          />
          {erroresCampos.fecha_inicio && (
            <p className="error-campo">{erroresCampos.fecha_inicio.join(" ")}</p>
          )}
        </div>

        <div className="campo">
          <label htmlFor="genero">Género:</label>
          <select
            id="genero"
            name="genero"
            aria-invalid={Boolean(erroresCampos.genero)}
            value={formulario.genero}
            onChange={actualizarCampo}
          >
            <option value="">Selecciona una opción</option>
            <option value="H">Hombre</option>
            <option value="M">Mujer</option>
            <option value="O">Otro</option>
            <option value="P">Prefiero no decirlo</option>
          </select>
          {erroresCampos.genero && (
            <p className="error-campo">{erroresCampos.genero.join(" ")}</p>
          )}
        </div>

        <div className="campo">
          <label htmlFor="telefono_contacto">Teléfono de contacto</label>
          <input
            id="telefono_contacto"
            type="tel"
            name="telefono_contacto"
            maxLength={20}
            aria-invalid={Boolean(erroresCampos.telefono_contacto)}
            value={formulario.telefono_contacto}
            onChange={actualizarCampo}
          />
          {erroresCampos.telefono_contacto && (
            <p className="error-campo">
              {erroresCampos.telefono_contacto.join(" ")}
            </p>
          )}
        </div>

        <div className="campo">
          <label htmlFor="suscripcion">Tipo de suscripcion:</label>
          <select
            id="suscripcion"
            name="suscripcion"
            value={formulario.suscripcion}
            aria-invalid={Boolean(erroresCampos.suscripcion)}
            onChange={actualizarCampo}
            required
          >
            <option value="">Selecciona una opción</option>
            <option value="pro">Pro</option>
            <option value="plus">Plus</option>
            <option value="n">Normal</option>
          </select>
          {erroresCampos.suscripcion && (
            <p className="error-campo">{erroresCampos.suscripcion.join(" ")}</p>
          )}
        </div>

        <div className="campo">
          <label htmlFor="correo">Correo electrónico:</label>
          <input
            id="correo"
            type="email"
            name="correo"
            aria-invalid={Boolean(erroresCampos.correo)}
            value={formulario.correo}
            onChange={actualizarCampo}
          />
          {erroresCampos.correo && (
            <p className="error-campo">{erroresCampos.correo.join(" ")}</p>
          )}
        </div>

        <button className="boton" type="submit">
          {enviando ? "Registrando..." : "Registrar cliente"}
        </button>
      </fieldset>
    </form>
  );
}

export default FormularioCliente;
