import Inicio from "./pages/Inicio";
import ListaClientes from "./pages/ListaClientes";
import RegistroClientes from "./pages/RegistroClientes";
import GestionCliente from "./pages/GestionCliente";
import { Link, NavLink, Routes, Route } from "react-router-dom";

// Cada ruta muestra una página. El segmento :id identifica al cliente en la vista de detalle.
function App() {
  return (
    <>
      <header className="cabecera">
        <div className="cabecera-interior">
          <Link to="/" className="marca">
            <span aria-hidden="true">✦</span>
            Club Malanche
          </Link>
          <nav aria-label="Navegación principal">
            <NavLink to="/" end>Inicio</NavLink>
            <NavLink to="/clientes" end>Clientes</NavLink>
            <NavLink to="/clientes/registrar">Registrar</NavLink>
          </nav>
        </div>
      </header>
      <main className="contenedor">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/clientes/registrar" element={<RegistroClientes />} />
          <Route path="/clientes" element={<ListaClientes />} />
          <Route path="/clientes/:id" element={<GestionCliente />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
