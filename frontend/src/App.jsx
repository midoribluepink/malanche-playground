import Inicio from "./pages/Inicio";
import ListaClientes from "./pages/ListaClientes";
import RegistroClientes from "./pages/RegistroClientes";
import GestionCliente from "./pages/GestionCliente";
import { Routes, Route } from "react-router-dom";

// Cada ruta muestra una página. El segmento :id identifica al cliente en la vista de detalle.
function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/clientes/registrar" element={<RegistroClientes />} />
      <Route path="/clientes" element={<ListaClientes />} />
      <Route path="/clientes/:id" element={<GestionCliente />} />
    </Routes>
  );
}

export default App;
