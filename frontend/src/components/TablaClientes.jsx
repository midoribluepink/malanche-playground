// Recibe la lista por la prop clientes y devuelve una tabla, con una fila por
// registro y el ID del servidor como clave estable. La edad proviene de la API.
function TablaClientes({ clientes }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Id</th>
          <th>Nombre</th>
          <th>Apellidos</th>
          <th>Edad</th>
        </tr>
      </thead>
      <tbody>
        {clientes.map((cliente) => (
          <tr key={cliente.id}>
            <td>{cliente.id}</td>
            <td>{cliente.nombre}</td>
            <td>{cliente.apellidos}</td>
            <td>{cliente.edad}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default TablaClientes;
