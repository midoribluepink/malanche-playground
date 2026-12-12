import { Link } from "react-router-dom";

// Punto de entrada a las páginas de listado y registro de clientes.
function Inicio() {
  return (
    <main>
      <h1>Administración de Gimnasio</h1>
      <Link to="/clientes">Ver clientes</Link>
      <Link to="/clientes/registrar">Registrar cliente</Link>
    </main>
  );
}

export default Inicio;
