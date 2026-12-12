import { Link } from "react-router-dom";
// El ID de la API identifica cada fila en React y construye su enlace al detalle.
// La edad se muestra tal como llega de la API.
function TablaClientes({ clientes }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Id</th>
          <th>Nombre</th>
          <th>Apellidos</th>
          <th>Edad</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {clientes.map((cliente) => (
          <tr key={cliente.id}>
            <td>{cliente.id}</td>
            <td>{cliente.nombre}</td>
            <td>{cliente.apellidos}</td>
            <td>{cliente.edad}</td>
            <td>
              <Link className="enlace-tabla" to={`/clientes/${cliente.id}`}>Gestionar <span aria-hidden="true">→</span></Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default TablaClientes;
