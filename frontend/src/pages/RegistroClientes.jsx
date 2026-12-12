import FormularioCliente from "../components/FormularioCliente";
import { crearCliente } from "../api/clientes";
import { Link } from "react-router-dom";
import { useState } from "react";

// Guarda el último registro confirmado para mostrar el aviso y el enlace al detalle.
function RegistroClientes() {
  const [clienteRegistrado, setClienteRegistrado] = useState(null);

  // Retira el aviso del intento anterior y deja que el formulario gestione los errores.
  async function agregarCliente(datosCliente) {
    setClienteRegistrado(null);

    const cliente = await crearCliente(datosCliente);

    setClienteRegistrado(cliente);
  }

  return (
    <section>
      <Link to="/">Volver a inicio</Link>
      <h1>Registrar cliente</h1>
      {clienteRegistrado && (
        <div className="registro-exitoso" role="status">
          <p>
            {clienteRegistrado.nombre} {clienteRegistrado.apellidos} se ha
            registrado correctamente.
          </p>

          <Link to={`/clientes/${clienteRegistrado.id}`}>
            Ver cliente registrado
          </Link>
        </div>
      )}
      <FormularioCliente onRegistrar={agregarCliente} />
    </section>
  );
}

export default RegistroClientes;
