import RegistroClientes from "./pages/RegistroClientes";

// Componente raíz sin props. Devuelve el marco de la aplicación y delega
// la gestión de clientes a la página.
function App() {
  return (
    <main>
      <h1>Administración de gimnasio</h1>
      <p>Sistema de gestión de clientes</p>
      <RegistroClientes />
    </main>
  );
}

export default App;
