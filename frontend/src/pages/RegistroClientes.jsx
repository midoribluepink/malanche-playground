import { useState, useEffect  } from "react";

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

    const [nombre, setNombre] = useState("");
    const [apellidos, setApellidos] = useState("");
    const [telefono, setTelefono] = useState("");
    const [fechaRegistro, setFechaRegistro] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [clientes, setClientes] = useState([]);

    async function registrarCliente(evento) {
        evento.preventDefault();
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

        const cliente = {
            nombre: nombre,
            apellidos: apellidos,
            telefono: telefono,
            fecha_registro: fechaRegistro
        };

        try {

            const csrfToken = obtenerCookie("csrftoken");

            if (!csrfToken) {
                console.log("No se encontró el token CSRF");
                setMensaje("No se pudo obtener el token de seguridad");
                return;
            }  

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

                setNombre("");
                setApellidos("");
                setTelefono("");
                setFechaRegistro("");
                setMensaje("Cliente registrado correctamente");

                await obtenerClientes();
                                
            } else {
                setMensaje("No se pudo registrar el cliente");
            }

            

        } catch (error) {
            console.log("Error al registrar el cliente:", error);
            setMensaje("No se pudo conectar con el servidor");
        }
    

        
    }

    async function obtenerClientes() {
        try {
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
                                <td>{cliente.fecha_registro}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
</div>
        
    );
}

export default RegistroClientes;

