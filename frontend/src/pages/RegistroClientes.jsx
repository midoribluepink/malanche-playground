import { useState, useEffect  } from "react";

// Lee una cookie por nombre y conserva cualquier signo "=" dentro de su valor.
function obtenerCookie(nombre) {
    const cookies = document.cookie.split(";");

    for (const cookie of cookies) {
        const [clave, ...valor] = cookie.trim().split("=");

        if (clave === nombre) {
            return decodeURIComponent(valor.join("="));
        }
    }

    return null;
}

function RegistroClientes() {
    // Estados controlados del formulario y de la lista mostrada en la tabla.
    const [nombre, setNombre] = useState("");
    const [apellidos, setApellidos] = useState("");
    const [telefono, setTelefono] = useState("");
    const [fechaRegistro, setFechaRegistro] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [clientes, setClientes] = useState([]);

    async function registrarCliente(evento) {
        evento.preventDefault();

        // Evita enviar datos incompletos al servidor.
        if (
            nombre.trim() === "" ||
            apellidos.trim() === "" ||
            telefono.trim() === "" ||
            fechaRegistro === ""
        ) {
            setMensaje("Debes completar todos los campos");
            return;
        }
        setMensaje("");

        // Convierte los valores del formulario al formato esperado por la API.
        const cliente = {
            nombre: nombre,
            apellidos: apellidos,
            telefono: telefono,
            fecha_inicio: fechaRegistro
        };

        try {

            const csrfToken = obtenerCookie("csrftoken");

            // Django requiere este token para aceptar peticiones de modificación.
            if (!csrfToken) {
                console.log("No se encontró el token CSRF");
                setMensaje("No se pudo obtener el token de seguridad");
                return;
            }  

            // credentials: "include" permite enviar la cookie de sesión al backend.
            const respuesta = await fetch(
                "http://localhost:8000/clientes/",
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": csrfToken
                    },
                    body: JSON.stringify(cliente)
                }
            );

            if (respuesta.ok) {

                const datos = await respuesta.json();

                console.log(datos);

                // Limpia el formulario y actualiza la tabla después de registrar.
                setNombre("");
                setApellidos("");
                setTelefono("");
                setFechaRegistro("");
                setMensaje("Cliente registrado correctamente");

                await obtenerClientes();
                                
            } else {
                console.log("Error HTTP:", respuesta.status);
                setMensaje("No se pudo registrar el cliente");
            }

            

        } catch (error) {
            console.log("Error al registrar el cliente:", error);
            setMensaje("No se pudo conectar con el servidor");
        }
    

        
    }

    async function obtenerClientes() {
        try {
            // Consulta el listado completo para mantener la tabla sincronizada.
            const respuesta = await fetch(
                "http://localhost:8000/clientes/"
            );

            if (respuesta.ok) {
                const datos = await respuesta.json();

                if (Array.isArray(datos)) {
                    setClientes(datos);
                } else {
                    console.log("La respuesta no contiene una lista de clientes");
                }

            } else {
                console.log("Error HTTP:", respuesta.status);
            }

        } catch (error) {
        console.log("Error al obtener los clientes:", error);
    }
}

    useEffect(() => {
        async function inicializar() {
            try {
                // Solicita al backend la cookie CSRF antes de permitir el registro.
                await fetch("http://localhost:8000/csrf/", {
                    credentials: "include"
                });

                await obtenerClientes();

            } catch (error) {
                console.log("Error al inicializar:", error);
            }
        }

        inicializar();
    }, []);   

    return (
        <div>
            <h1>Registro de clientes</h1>

            <form onSubmit={registrarCliente}>
                <label>Nombre:</label>
                <input 
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)} 
                />

                <label>Apellidos:</label>
                <input 
                    type="text" 
                    value={apellidos}
                    onChange={(e) => setApellidos(e.target.value)}
                />

                <label>Teléfono:</label>
                <input 
                    type="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)} 
                />

                <label>Fecha de registro:</label>
                <input 
                    type="date"
                    value={fechaRegistro}
                    onChange={(e) => setFechaRegistro(e.target.value)}
                />

                <button type="submit">Registrar cliente</button>
            </form>

             <p>{mensaje}</p>

             <h2>Clientes registrados</h2>

            <table>
                <thead>
                    <tr>
                        <th>Nombre</th>
                        <th>Apellidos</th>
                        <th>Teléfono</th>
                        <th>Fecha de registro</th>
                    </tr>
                </thead>

                <tbody>
                    {clientes.length === 0 ? (
                        <tr>
                            <td colSpan="4">
                                Todavía no hay clientes registrados
                            </td>
                        </tr>
                    ) : (
                        clientes.map((cliente) => (
                            <tr key={cliente.id}>
                                <td>{cliente.nombre}</td>
                                <td>{cliente.apellidos}</td>
                                <td>{cliente.telefono}</td>
                                <td>{cliente.fecha_inicio}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
</div>
        
    );
}

export default RegistroClientes;

