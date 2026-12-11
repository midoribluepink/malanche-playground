import { useState } from "react";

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

// Devuelve el formulario y delega el alta de clientes en la prop onRegistrar.
// Espera que el callback reciba los campos actuales y rechace su promesa si falla el alta.
function FormularioCliente({ onRegistrar }) {
  // formulario contiene los valores editables que React refleja en los controles.
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);

  // enviando bloquea los controles mientras se espera la respuesta del alta.
  // error guarda el mensaje del último intento fallido, o null.
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  // Recibe el evento de cambio y actualiza el campo identificado por name.
  // Conserva el resto del borrador y no devuelve un valor.
  function actualizarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  }

  // Manejador asíncrono del envío. Recibe el evento, evita la navegación del
  // formulario y espera el alta. Reinicia el borrador si la operación termina
  // bien y lo conserva si falla. Su promesa se resuelve con undefined en ambos casos.
  async function registrarCliente(evento) {
    evento.preventDefault();

    setEnviando(true);
    setError(null);

    try {
      await onRegistrar(formulario);

      setFormulario(FORMULARIO_INICIAL);
    } catch (error) {
      setError(error.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={registrarCliente}>
      {error && <p>{error}</p>}
      <fieldset disabled={enviando}>
        <label htmlFor="nombre">Nombre:</label>

        <input
          id="nombre"
          name="nombre"
          type="text"
          maxLength={100}
          value={formulario.nombre}
          onChange={actualizarCampo}
          required
        />
        <label htmlFor="apellidos">Apellidos:</label>

        <input
          id="apellidos"
          name="apellidos"
          type="text"
          maxLength={150}
          value={formulario.apellidos}
          onChange={actualizarCampo}
          required
        />
        <label htmlFor="telefono">Teléfono:</label>

        <input
          id="telefono"
          type="tel"
          name="telefono"
          maxLength={20}
          value={formulario.telefono}
          onChange={actualizarCampo}
          required
        />
        <label htmlFor="fecha_nacimiento">Fecha de nacimiento:</label>

        <input
          id="fecha_nacimiento"
          type="date"
          name="fecha_nacimiento"
          value={formulario.fecha_nacimiento}
          onChange={actualizarCampo}
          required
        />
        <label htmlFor="fecha_inicio">Fecha de inicio:</label>

        <input
          id="fecha_inicio"
          type="date"
          name="fecha_inicio"
          value={formulario.fecha_inicio}
          onChange={actualizarCampo}
          required
        />
        <label htmlFor="genero">Género:</label>

        <select
          id="genero"
          name="genero"
          value={formulario.genero}
          onChange={actualizarCampo}
        >
          <option value="">Selecciona una opción</option>
          <option value="H">Hombre</option>
          <option value="M">Mujer</option>
          <option value="O">Otro</option>
          <option value="P">Prefiero no decirlo</option>
        </select>
        <label htmlFor="telefono_contacto">Teléfono de contacto</label>

        <input
          id="telefono_contacto"
          type="tel"
          name="telefono_contacto"
          maxLength={20}
          value={formulario.telefono_contacto}
          onChange={actualizarCampo}
        />
        <label htmlFor="suscripcion">Tipo de suscripcion:</label>

        <select
          id="suscripcion"
          name="suscripcion"
          value={formulario.suscripcion}
          onChange={actualizarCampo}
          required
        >
          <option value="">Selecciona una opción</option>
          <option value="pro">Pro</option>
          <option value="plus">Plus</option>
          <option value="n">Normal</option>
        </select>

        <label htmlFor="correo">Correo electrónico:</label>

        <input
          id="correo"
          type="email"
          name="correo"
          value={formulario.correo}
          onChange={actualizarCampo}
        />

        <button type="submit">Registrar cliente</button>
      </fieldset>
    </form>
  );
}

export default FormularioCliente;
