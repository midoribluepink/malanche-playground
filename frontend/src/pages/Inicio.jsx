import { Link } from "react-router-dom";
import entrenadoras from "../assets/entrenadoras-malanche.jpg";

// Punto de entrada a las páginas de listado y registro de clientes.
function Inicio() {
  return (
    <section className="portada" aria-labelledby="titulo-inicio">
      <div className="portada-texto">
        <h1 id="titulo-inicio">Administración del gimnasio</h1>
        <p className="portada-mensaje">Entrena con waifus uwu</p>
        <div className="acciones">
          <Link className="boton" to="/clientes">
            Ver clientes <span aria-hidden="true">→</span>
          </Link>
          <Link className="boton boton-suave" to="/clientes/registrar">
            Registrar cliente
          </Link>
        </div>
      </div>
      <img
        className="portada-imagen"
        src={entrenadoras}
        alt="Dos entrenadoras anime sonrojadas con un portapapeles y una mancuerna"
        width="1448"
        height="1086"
      />
    </section>
  );
}

export default Inicio;
