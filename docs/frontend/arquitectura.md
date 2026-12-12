# Arquitectura del frontend de Club Malanche

Documentación de la rama `experiment/frontend-r` a partir de `fe6e550` y los estilos presentes en el árbol de trabajo. El repositorio conserva sus README y el contrato de API en sus ubicaciones originales. Esta guía vive en `docs/frontend/` para que pueda consultarse junto al código sin duplicar el contrato histórico.

## Índice

1. [Visión general](#1-visión-general)
2. [Estructura de archivos](#2-estructura-de-archivos)
3. [Jerarquía de componentes](#3-jerarquía-de-componentes)
4. [Mapa de navegación](#4-mapa-de-navegación)
5. [Arquitectura por capas](#5-arquitectura-por-capas)
6. [Flujo de datos y estados](#6-flujo-de-datos-y-estados)
7. [Secuencias del CRUD](#7-secuencias-del-crud)
8. [Formulario reutilizable](#8-formulario-reutilizable)
9. [Flujo de PATCH](#9-flujo-de-patch)
10. [Comunicación HTTP y CSRF](#10-comunicación-http-y-csrf)
11. [Gestión de errores](#11-gestión-de-errores)
12. [Catálogo de funciones](#12-catálogo-de-funciones)
13. [Estado actual y limitaciones](#13-estado-actual-y-limitaciones)

## 1. Visión general

Club Malanche administra fichas de clientes de un gimnasio. Permite registrar clientes, consultar el listado y una ficha individual, editar datos y eliminar registros con confirmación. JavaScript y JSX expresan la interfaz, React gestiona su estado, React Router resuelve las rutas en el navegador y Vite sirve y compila la aplicación.

React recoge los datos, aplica restricciones de formulario y muestra resultados. Django REST Framework recibe las peticiones, valida el cuerpo, calcula la edad y serializa los registros. Django usa su ORM para leer y escribir en SQLite. [Dependencias del frontend](../../frontend/package.json) · [Vistas](../../backend/core/views.py) · [Configuración de Django](../../backend/config/settings.py)

```mermaid
flowchart LR
    U["Personal del gimnasio"] --> R["React en el navegador"]
    V["Vite"] -->|Sirve o compila| R
    R -->|Fetch HTTP| D["Django REST Framework"]
    D -->|Estado HTTP y cuerpo JSON cuando corresponde| R
    D -->|ORM de Django| B[("SQLite")]
```

## 2. Estructura de archivos

```text
frontend/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── eslint.config.js
├── public/
│   └── vite.svg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── api/
    │   ├── clientes.js
    │   └── http.js
    ├── components/
    │   ├── FormularioCliente.jsx
    │   └── TablaClientes.jsx
    ├── pages/
    │   ├── Inicio.jsx
    │   ├── ListaClientes.jsx
    │   ├── RegistroClientes.jsx
    │   └── GestionCliente.jsx
    ├── utils/
    │   ├── clientes.js
    │   ├── errores.js
    │   └── objetos.js
    └── assets/
        ├── entrenadoras-malanche.jpg
        ├── react.svg
        └── tsundere.png
```

| Archivo | Responsabilidad |
| --- | --- |
| [index.html](../../frontend/index.html), [main.jsx](../../frontend/src/main.jsx) | El HTML declara `#root`. El módulo monta React, importa CSS global y envuelve `App` en `StrictMode` y `BrowserRouter`. |
| [App.jsx](../../frontend/src/App.jsx) | Cabecera, navegación común, contenedor y selección de página por URL. |
| [Inicio.jsx](../../frontend/src/pages/Inicio.jsx) | Portada ilustrada con accesos al listado y al registro. |
| [ListaClientes.jsx](../../frontend/src/pages/ListaClientes.jsx) | Consulta la colección y muestra carga, error, lista vacía o tabla con total. |
| [RegistroClientes.jsx](../../frontend/src/pages/RegistroClientes.jsx) | Envía el alta y muestra la confirmación con enlace a la ficha creada. |
| [GestionCliente.jsx](../../frontend/src/pages/GestionCliente.jsx) | Consulta la ficha y coordina sus modos de lectura y edición, así como la confirmación de borrado. |
| [FormularioCliente.jsx](../../frontend/src/components/FormularioCliente.jsx) | Controles de registro y edición, borrador, envío y mensajes de validación. |
| [TablaClientes.jsx](../../frontend/src/components/TablaClientes.jsx) | Presenta filas y genera enlaces a fichas a partir de los IDs. |
| [api/clientes.js](../../frontend/src/api/clientes.js) | Define las cinco operaciones del CRUD, las rutas y los cuerpos JSON. |
| [api/http.js](../../frontend/src/api/http.js) | Configura Fetch, obtiene CSRF y traduce respuestas y errores HTTP. |
| [utils/clientes.js](../../frontend/src/utils/clientes.js), [utils/objetos.js](../../frontend/src/utils/objetos.js), [utils/errores.js](../../frontend/src/utils/errores.js) | Proyectan los campos editables, comparan el borrador y distribuyen mensajes de validación, respectivamente. |
| [index.css](../../frontend/src/index.css) | Tokens de color, navegación, portada, tabla, ficha, formularios, botones y reglas adaptables. |
| [vite.config.js](../../frontend/vite.config.js), [eslint.config.js](../../frontend/eslint.config.js) | Integración de React con Vite y reglas de análisis estático. |

## 3. Jerarquía de componentes

```mermaid
flowchart TD
    M["main.jsx · createRoot"] --> S["StrictMode"]
    S --> B["BrowserRouter"]
    B --> A["App"]
    A --> H["Cabecera · Link y NavLink"]
    A --> R["Routes"]
    R --> I["Inicio"]
    R --> L["ListaClientes"]
    R --> C["RegistroClientes"]
    R --> G["GestionCliente"]
    L -->|Con clientes disponibles| T["TablaClientes"]
    C -->|Modo registro| F["FormularioCliente"]
    G -->|Modo edición| F
    G -->|Modo consulta| D["Ficha y acciones"]
```

Las dos flechas hacia `FormularioCliente` indican reutilización del componente. Cada montaje crea su propio borrador y estado de errores.

## 4. Mapa de navegación

```mermaid
flowchart LR
    N["Cabecera global"] --> I["/"]
    N --> L["/clientes"]
    N --> R["/clientes/registrar"]
    I -->|Ver clientes| L
    I -->|Registrar cliente| R
    L -->|Registrar cliente| R
    L -->|Gestionar| D["/clientes/:id"]
    R -->|Abrir ficha tras el alta| D
    D -->|Volver o completar DELETE| L
    D -->|Editar o cancelar en la misma URL| D
```

| Ruta React en `localhost:5173` | Solicitudes a Django en `localhost:8000` |
| --- | --- |
| `/` | La portada no consulta la API de clientes. |
| `/clientes` | `GET /clientes/` |
| `/clientes/registrar` | `POST /clientes/` al enviar. |
| `/clientes/:id` | `GET /clientes/<int:id>/` al consultar, `PATCH` al guardar, `DELETE` al confirmar. |

Las rutas React seleccionan vistas y los endpoints Django procesan datos. Las escrituras pueden iniciar antes un `GET /csrf/`. [Rutas de React](../../frontend/src/App.jsx) · [URLs de Django](../../backend/config/urls.py)

## 5. Arquitectura por capas

```mermaid
flowchart LR
    U["Usuario"] --> P["Páginas"]
    P -->|Props| C["Componentes"]
    C -->|Callback onEnviar| P
    P -->|Preparar datos y calcular diferencias| X["Funciones auxiliares"]
    C -->|Diferencias y mensajes| X
    P --> A["api/clientes.js"]
    A --> H["api/http.js"]
    H --> F["Fetch API"]
    F --> D["Vistas y serializer de Django"]
    D --> O["ORM y modelo Cliente"]
    O --> B[("SQLite")]
```

Las páginas poseen los datos confirmados por el servidor y coordinan operaciones. Los componentes presentan datos o recogen entradas. Los auxiliares transforman objetos en memoria. La capa API adapta las operaciones a rutas y métodos. La capa HTTP se encarga de cabeceras, cookies, respuestas y excepciones. El navegador realiza el transporte y aplica sus políticas de origen y cookies. Django valida y persiste antes de devolver el resultado.

## 6. Flujo de datos y estados

Las props fluyen de la página al hijo. `ListaClientes` entrega `clientes` a la tabla. Las páginas de registro y gestión delegan en el formulario la captura de datos mediante `onEnviar`. El formulario invoca el callback con su borrador y espera su promesa. Los cambios con `useState` vuelven a renderizar la interfaz. `hayCambios`, los textos del botón y el total de clientes se calculan durante el render a partir de props o estado.

| Componente | Estado | Tipo aproximado | Responsabilidad |
| --- | --- | --- | --- |
| ListaClientes | `clientes` | `Cliente[]` | Colección recibida, inicialmente vacía. |
| ListaClientes | `cargando` | `boolean` | Espera inicial, empieza en `true`. |
| ListaClientes | `error` | `string \| null` | Fallo de carga del listado. |
| RegistroClientes | `clienteRegistrado` | `Cliente \| null` | Alta confirmada para el aviso y su enlace. |
| GestionCliente | `cliente` | `Cliente \| null` | Ficha confirmada por GET o PATCH. |
| GestionCliente | `cargando` | `boolean` | Consulta de ficha pendiente. |
| GestionCliente | `error` | `string \| null` | Fallo al consultar la ficha. |
| GestionCliente | `confirmarEliminacion` | `boolean` | Alterna el botón de eliminar y el panel de confirmación. |
| GestionCliente | `eliminando` | `boolean` | Solicitud DELETE pendiente y controles de confirmación deshabilitados. |
| GestionCliente | `errorEliminacion` | `string \| null` | Mensaje de fallo del borrado. |
| GestionCliente | `editando` | `boolean` | Alterna ficha y formulario en la misma ruta. |
| GestionCliente | `actualizacionExitosa` | `boolean` | Muestra la confirmación tras PATCH. |
| FormularioCliente | `formulario` | Objeto de valores de inputs | Borrador editable inicializado desde `datosIniciales`. |
| FormularioCliente | `erroresCampos` | Mapa de campo a lista de mensajes | Errores que se muestran junto al control. |
| FormularioCliente | `enviando` | `boolean` | Petición en curso y grupo de controles deshabilitado. |
| FormularioCliente | `error` | `string \| null` | Aviso general de envío. |

`App`, `Inicio` y `TablaClientes` carecen de estado local explícito. En el listado, `useEffect(..., [])` inicia la lectura al montar. En la ficha, `useEffect(..., [id])` también se ejecuta cuando cambia el parámetro de ruta. Ambos retiran el indicador de carga en `finally`. Cambiar de página desmonta la página saliente si cambia el componente renderizado. En la ficha, cancelar o guardar con éxito desmonta el formulario de edición. `StrictMode` puede ejecutar un ciclo adicional de efectos en desarrollo.

## 7. Secuencias del CRUD

Las escrituras pasan por la obtención del token descrita en [Comunicación HTTP y CSRF](#10-comunicación-http-y-csrf).

### GET del listado

```mermaid
sequenceDiagram
    participant P as ListaClientes
    participant A as API clientes
    participant H as realizarPeticion
    participant D as Django
    P->>P: useEffect llama cargarClientes
    P->>A: obtenerClientes()
    A->>H: realizarPeticion con ruta de colección
    H->>D: Fetch GET /clientes/
    alt Éxito
        D-->>H: 200 con arreglo JSON
        H-->>A: Arreglo interpretado
        A-->>P: clientes
        P->>P: setClientes
    else Fallo HTTP o de transporte
        H-->>A: Promesa rechazada
        A-->>P: Excepción propagada
        P->>P: setError con el mensaje
    end
    P->>P: setCargando false y muestra tabla, vacío o error
```

### GET de una ficha

```mermaid
sequenceDiagram
    participant P as GestionCliente
    participant A as API clientes
    participant H as realizarPeticion
    participant D as Django
    P->>P: useParams y efecto dependiente de id
    P->>P: Activa carga y limpia error y cliente
    P->>A: obtenerCliente(id)
    A->>H: realizarPeticion con ruta de detalle
    H->>D: Fetch GET /clientes/{id}/
    alt Cliente encontrado
        D-->>H: 200 con cliente serializado
        H-->>A: Cliente interpretado
        A-->>P: Cliente
        P->>P: setCliente
    else Fallo, por ejemplo 404
        H-->>A: Promesa rechazada
        A-->>P: Excepción propagada
        P->>P: setError con el mensaje
    end
    P->>P: setCargando false y muestra ficha o error
```

### POST de un cliente

```mermaid
sequenceDiagram
    actor U as Usuario
    participant F as FormularioCliente
    participant P as RegistroClientes
    participant A as API clientes
    participant H as realizarPeticion
    participant D as Django
    U->>F: Envía el formulario válido para el navegador
    F->>F: Activa enviando y limpia errores previos
    F->>P: onEnviar ejecuta agregarCliente con el borrador
    P->>P: setClienteRegistrado null
    P->>A: crearCliente(datosCliente)
    A->>H: realizarPeticion con POST y cuerpo JSON
    H->>D: Fetch POST /clientes/ con CSRF
    alt Validación y guardado correctos
        D-->>H: 201 con cliente creado
        H-->>A: Cliente interpretado
        A-->>P: Cliente creado
        P->>P: setClienteRegistrado y muestra aviso con enlace
        P-->>F: Promesa cumplida
        F->>F: Restablece FORMULARIO_INICIAL
    else Petición fallida
        H-->>A: Promesa rechazada
        A-->>P: Excepción propagada
        P-->>F: Excepción propagada
        F->>F: Muestra errores y conserva el borrador
    end
    F->>F: Desactiva enviando
```

### PATCH de un cliente

```mermaid
sequenceDiagram
    participant F as FormularioCliente
    participant P as GestionCliente
    participant A as API clientes
    participant H as realizarPeticion
    participant D as Django
    F->>P: onEnviar ejecuta guardarCambios con el borrador
    P->>P: Normaliza el original y extrae los campos modificados
    alt Hay cambios
        P->>A: actualizarCliente(id, cambios)
        A->>H: realizarPeticion con PATCH y cambios JSON
        H->>D: Fetch PATCH /clientes/{id}/ con CSRF
        alt Actualización válida
            D-->>H: 200 con el cliente completo
            H-->>A: Cliente interpretado
            A-->>P: Cliente actualizado
            P->>P: Guarda respuesta, vuelve a consulta y muestra aviso
            P-->>F: Promesa cumplida y el formulario se desmonta
        else Petición fallida
            H-->>A: Promesa rechazada
            A-->>P: Excepción propagada
            P-->>F: Excepción propagada
            F->>F: Conserva el borrador, muestra errores y reactiva controles
        end
    else Sin cambios
        P-->>F: Retorno temprano sin petición
    end
```

### DELETE de un cliente

```mermaid
sequenceDiagram
    actor U as Usuario
    participant P as GestionCliente
    participant A as API clientes
    participant H as realizarPeticion
    participant D as Django
    U->>P: Eliminar cliente
    P->>P: Activa confirmarEliminacion
    U->>P: Confirmar eliminación
    P->>P: gestionarEliminacion activa eliminando y limpia el error
    P->>A: eliminarCliente(id)
    A->>H: realizarPeticion con DELETE
    H->>D: Fetch DELETE /clientes/{id}/ con CSRF
    alt Borrado correcto
        D-->>H: 204 sin cuerpo
        H-->>A: null
        A-->>P: Promesa cumplida
        P->>P: navega a /clientes con replace true
    else Petición fallida
        H-->>A: Promesa rechazada
        A-->>P: Excepción propagada
        P->>P: setErrorEliminacion y conserva la confirmación
    end
    Note over P: finally desactiva eliminando
```

## 8. Formulario reutilizable

| Prop | Tipo aproximado | Uso |
| --- | --- | --- |
| `onEnviar` | `(borrador) => Promise<void>` | Obligatoria en los dos usos actuales. Ejecuta `agregarCliente` o `guardarCambios` según la página. |
| `datosIniciales` | Objeto de nueve valores de input | Por defecto, `FORMULARIO_INICIAL` con cadenas vacías. La edición recibe el resultado de `prepararDatosCliente(cliente)`. |
| `modo` | `"registro" \| "edicion"` | Predeterminado `"registro"`. Cambia textos, obligatoriedad de fecha de nacimiento y disponibilidad del botón de envío. |
| `onCancelar` | `() => void` opcional | En edición, vuelve a la ficha y descarta el borrador al desmontar el formulario. |

Cada control usa `value` del estado y `onChange={actualizarCampo}`. Su atributo `name` selecciona la clave a editar y el error por campo que se retira. El aviso general permanece hasta el siguiente intento de envío. `useState(datosIniciales)` toma el valor inicial al montar. Los renders posteriores comparan el borrador con las props actuales, sin reinicializarlo.

El navegador aplica `required`, `maxLength` y las restricciones de controles como `date` y `email` antes del evento de envío. `enviarFormulario` llama a `preventDefault()`, limpia avisos, activa `enviando` y espera el callback. Durante la petición se deshabilita todo el `fieldset`. En edición, Guardar también se deshabilita cuando la comparación queda vacía. En registro, una respuesta exitosa limpia el borrador. En edición, el padre vuelve a la ficha. [FormularioCliente](../../frontend/src/components/FormularioCliente.jsx)

```mermaid
flowchart TD
    A["Montaje con valores iniciales"] --> B["Borrador editable"]
    B -->|Cambio de input| C["Actualiza el campo y retira su error"]
    C --> B
    B -->|Cancelar en edición| X["Vuelve a la ficha y desmonta"]
    B -->|Envío válido y botón habilitado| E["Limpia errores y deshabilita controles"]
    E -->|Fallo| F["Muestra errores y conserva borrador"]
    F --> B
    E -->|Alta exitosa| G["Restablece campos vacíos"]
    G --> B
    E -->|Edición exitosa| X
```

## 9. Flujo de PATCH

1. `GestionCliente` llama a `prepararDatosCliente(cliente)` y pasa el resultado como `datosIniciales`. El auxiliar selecciona `nombre`, `apellidos`, `telefono`, `fecha_nacimiento`, `fecha_inicio`, `genero`, `telefono_contacto`, `suscripcion` y `correo`. Deja fuera `id` y `edad`, y convierte valores nulos o ausentes en `""`.
2. `FormularioCliente` usa `obtenerCambios(datosIniciales, formulario)` para habilitar Guardar. El auxiliar recorre las entradas del borrador y compara cada valor con `!==`. El callback recibe el borrador completo.
3. `guardarCambios` vuelve a preparar el original y obtiene las diferencias. Si la fecha de nacimiento está entre los cambios y se vació, envía `null`. Una fecha originalmente nula y que permanece vacía queda fuera del payload.
4. `actualizarCliente(id, cambios)` serializa las diferencias, y `realizarPeticion` envía el PATCH. Django busca la ficha y usa `partial=True`, así que los campos omitidos se conservan.
5. `GestionCliente` reemplaza su estado con el cliente completo que devuelve el servidor, vuelve al modo consulta y muestra el aviso de éxito. Esto incluye la edad recalculada por el serializer.

[Auxiliar de clientes](../../frontend/src/utils/clientes.js) · [Comparación](../../frontend/src/utils/objetos.js) · [Ficha](../../frontend/src/pages/GestionCliente.jsx) · [Serializer](../../backend/core/serializers.py)

**Ejemplo para el cliente 17.** Original normalizado y borrador con una fecha eliminada y un teléfono nuevo.

```js
const original = {
  nombre: "Ana", apellidos: "Martínez", telefono: "5550000000",
  fecha_nacimiento: "2000-02-29", fecha_inicio: "2026-12-07",
  genero: "M", telefono_contacto: "", suscripcion: "plus",
  correo: "ana@example.com",
};
const borrador = { ...original, telefono: "5550000017", fecha_nacimiento: "" };
```

Cuerpo de `PATCH /clientes/17/`.

```json
{"telefono":"5550000017","fecha_nacimiento":null}
```

Respuesta esperada con `200 OK`.

```json
{
  "id": 17,
  "nombre": "Ana",
  "apellidos": "Martínez",
  "telefono": "5550000017",
  "fecha_nacimiento": null,
  "fecha_inicio": "2026-12-07",
  "genero": "M",
  "telefono_contacto": "",
  "suscripcion": "plus",
  "correo": "ana@example.com",
  "edad": null
}
```

## 10. Comunicación HTTP y CSRF

`realizarPeticion(ruta, opciones = {})` concatena la ruta con `http://localhost:8000`, normaliza el método a mayúsculas y reconstruye las cabeceras con `Headers`. Fetch recibe `credentials: "include"` por defecto, seguido de las opciones del llamador y finalmente el método y las cabeceras calculadas. Los llamadores actuales conservan el valor predeterminado de credenciales. POST y PATCH añaden `Content-Type: application/json` y serializan el cuerpo. El código actual no establece explícitamente `Accept`. [Transporte HTTP](../../frontend/src/api/http.js) · [API de clientes](../../frontend/src/api/clientes.js)

| Método | Cuerpo de solicitud | Token gestionado por el cliente | Resultado exitoso |
| --- | --- | --- | --- |
| GET de colección o ficha | Sin cuerpo | No | Arreglo o cliente a partir de JSON. |
| POST | JSON del borrador | Sí | Cliente creado, HTTP 201. |
| PATCH | JSON de campos modificados | Sí | Cliente completo actualizado, HTTP 200. |
| DELETE | Sin cuerpo | Sí | `null` en JavaScript, HTTP 204 sin cuerpo. |
| GET de CSRF | Sin cuerpo | No | JSON de confirmación y cookie mediante `Set-Cookie` cuando corresponde. |

```mermaid
flowchart TD
    A["realizarPeticion recibe POST, PATCH o DELETE"] --> B["obtenerTokenCSRF lee csrftoken en document.cookie"]
    B --> C{"¿Hay token visible?"}
    C -->|Sí| H["Añade X-CSRFToken y ejecuta Fetch con credenciales"]
    C -->|No| D["obtenerCSRF llama realizarPeticion para GET /csrf/"]
    D -->|Éxito| E["El navegador procesa Set-Cookie y se relee document.cookie"]
    D -->|Fallo| F["Se propaga el error antes de la escritura"]
    E --> G{"¿Apareció el token?"}
    G -->|Sí| H
    G -->|No| I["Lanza Error por falta de token"]
```

`GET`, `HEAD`, `OPTIONS` y `TRACE` son los métodos que el módulo trata como seguros. El GET interno de CSRF evita repetir la obtención del token. El token se lee de la cookie y el JSON de ese GET contiene un mensaje de confirmación. Las credenciales permiten el intercambio de cookies sujeto a la política del navegador y a CORS.

**Configuración observada en Django.** `localhost:5173` figura en los orígenes CORS permitidos y en los orígenes CSRF confiables. CORS permite credenciales. Están presentes `CsrfViewMiddleware`, `@ensure_csrf_cookie` en `obtener_csrf` y `@csrf_protect` aplicado a las vistas CRUD. [Configuración](../../backend/config/settings.py) · [Vistas](../../backend/core/views.py)

**Comprobación efectiva pendiente.** El HTTP del cliente demuestra cómo se intenta enviar el token. Los decoradores muestran la intención del servidor. Las pruebas revisadas usan el cliente de pruebas sin activar `enforce_csrf_checks` y no verifican que una escritura anónima sin token se rechace. El orden de los decoradores respecto a `@api_view` merece una prueba de integración con comprobaciones CSRF activas. El [contrato histórico](../../contrato_de_api.md) referencia `backend-r` y afirma obligatoriedad para POST. Esa afirmación requiere verificación en la rama actual.

## 11. Gestión de errores

`realizarPeticion` comprueba `respuesta.ok`. Para una respuesta HTTP fallida intenta leer JSON y lanza `ErrorHTTP(status, datos)`, con `datos = null` si el cuerpo no se puede interpretar como JSON. Una respuesta exitosa con 204 devuelve `null` antes de leer el cuerpo. Los fallos de red o CORS rechazados por Fetch, así como un JSON inválido en una respuesta exitosa, se propagan como excepciones originales.

```mermaid
flowchart LR
    D["Django devuelve 400 con JSON"] --> H["realizarPeticion lanza ErrorHTTP"]
    H --> P["La función API y el callback propagan el rechazo"]
    P --> F["enviarFormulario captura el error"]
    F -->|400 con cuerpo objeto| S["separarErroresValidacion"]
    S -->|Claves de campos| C["Mensajes junto al control y aria-invalid"]
    S -->|detail o non_field_errors| G["Aviso general"]
    F -->|Otros errores| M["Usa error.message"]
```

El auxiliar acepta valores de tipo cadena o arreglo y omite otros tipos. Si los mensajes generales existen, el formulario los une con espacios. Cuando del 400 no se extrae ningún mensaje, usa `error.message`. En todos los fallos de envío conserva los valores del borrador y reactiva los controles. Las consultas y el borrado capturan los errores en sus propias páginas y muestran el mensaje de la excepción. `esErrorCliente()` y `esErrorServidor()` clasifican rangos HTTP, aunque el formulario comprueba directamente el estado 400. [ErrorHTTP](../../frontend/src/api/http.js) · [Auxiliar de errores](../../frontend/src/utils/errores.js)

## 12. Catálogo de funciones

`Cliente` representa el registro de la API, `Borrador` los campos del formulario y `Cambios` un objeto parcial de esos campos. `id` llega como cadena desde `useParams` y se interpola en la ruta. En las respuestas, `id` es numérico.

| Función | Archivo | Argumentos aproximados | Retorno | Ejecución | Responsabilidad y dependencias |
| --- | --- | --- | --- | --- | --- |
| `App`, `Inicio` | [App.jsx](../../frontend/src/App.jsx), [Inicio.jsx](../../frontend/src/pages/Inicio.jsx) | Sin props declaradas | JSX | Síncrona | Rutas y navegación común, o portada. React Router e ilustración para Inicio. |
| `ListaClientes` | [ListaClientes.jsx](../../frontend/src/pages/ListaClientes.jsx) | Sin props declaradas | JSX | Síncrona | Coordina colección, estados y tabla con hooks. |
| `cargarClientes` | [ListaClientes.jsx](../../frontend/src/pages/ListaClientes.jsx) | Ninguno | `Promise<void>` | Asíncrona | Ejecuta `obtenerClientes` y actualiza estados del listado. |
| `RegistroClientes` | [RegistroClientes.jsx](../../frontend/src/pages/RegistroClientes.jsx) | Sin props declaradas | JSX | Síncrona | Presenta formulario de alta y resultado. |
| `agregarCliente` | [RegistroClientes.jsx](../../frontend/src/pages/RegistroClientes.jsx) | `Borrador` | `Promise<void>` | Asíncrona | Llama a `crearCliente` y guarda la respuesta para el aviso. |
| `GestionCliente` | [GestionCliente.jsx](../../frontend/src/pages/GestionCliente.jsx) | Sin props declaradas | JSX | Síncrona | Coordina ficha, edición y borrado con hooks y React Router. |
| `cargarCliente` | [GestionCliente.jsx](../../frontend/src/pages/GestionCliente.jsx) | Ninguno. Captura `id` | `Promise<void>` | Asíncrona | Llama a `obtenerCliente` y actualiza estados de la ficha. |
| `guardarCambios` | [GestionCliente.jsx](../../frontend/src/pages/GestionCliente.jsx) | `Borrador` | `Promise<void>` | Asíncrona | Usa los auxiliares de normalización y comparación, y `actualizarCliente`. |
| `gestionarEliminacion` | [GestionCliente.jsx](../../frontend/src/pages/GestionCliente.jsx) | Ninguno | `Promise<void>` | Asíncrona | Llama a `eliminarCliente` y navega al listado si tiene éxito. |
| `TablaClientes` | [TablaClientes.jsx](../../frontend/src/components/TablaClientes.jsx) | Props con `clientes: Cliente[]` | JSX | Síncrona | Genera filas y enlaces con `Link`. |
| `FormularioCliente` | [FormularioCliente.jsx](../../frontend/src/components/FormularioCliente.jsx) | Props de la sección 8 | JSX | Síncrona | Controla el borrador, errores y disponibilidad de envío. |
| `actualizarCampo` | [FormularioCliente.jsx](../../frontend/src/components/FormularioCliente.jsx) | Evento de cambio de input o select | `void` | Síncrona | Actualiza el borrador y quita el error de ese campo. |
| `enviarFormulario` | [FormularioCliente.jsx](../../frontend/src/components/FormularioCliente.jsx) | Evento de envío | `Promise<void>` | Asíncrona | Espera `onEnviar`, procesa `ErrorHTTP` y usa `separarErroresValidacion`. |
| `obtenerClientes` | [api/clientes.js](../../frontend/src/api/clientes.js) | Ninguno | `Promise<Cliente[]>` | Asíncrona | GET colección mediante `realizarPeticion`. |
| `obtenerCliente` | [api/clientes.js](../../frontend/src/api/clientes.js) | `id: string` o número | `Promise<Cliente>` | Asíncrona | GET detalle mediante `realizarPeticion`. |
| `crearCliente` | [api/clientes.js](../../frontend/src/api/clientes.js) | `Borrador` | `Promise<Cliente>` | Asíncrona | POST con JSON mediante `realizarPeticion`. |
| `actualizarCliente` | [api/clientes.js](../../frontend/src/api/clientes.js) | `id`, `Cambios` | `Promise<Cliente>` | Asíncrona | PATCH con JSON mediante `realizarPeticion`. |
| `eliminarCliente` | [api/clientes.js](../../frontend/src/api/clientes.js) | `id` | `Promise<null>` | Asíncrona | DELETE mediante `realizarPeticion`. |
| `realizarPeticion` | [api/http.js](../../frontend/src/api/http.js) | Ruta relativa, `RequestInit` opcional | `Promise` de valor JSON o `null` | Asíncrona | Usa `fetch`, `Headers`, `obtenerTokenCSRF` y `ErrorHTTP`. |
| `obtenerCookie` | [api/http.js](../../frontend/src/api/http.js) | Nombre de cookie | Cadena o `null` | Síncrona | Busca en `document.cookie`. |
| `obtenerTokenCSRF` | [api/http.js](../../frontend/src/api/http.js) | Ninguno | `Promise<string>` | Asíncrona | Lee la cookie y puede llamar a `obtenerCSRF`. |
| `obtenerCSRF` | [api/http.js](../../frontend/src/api/http.js) | Ninguno | Promesa del JSON de confirmación | Síncrona, devuelve una promesa | Delega el GET en `realizarPeticion`. |
| `ErrorHTTP` y sus métodos | [api/http.js](../../frontend/src/api/http.js) | Constructor con estado numérico y datos JSON o `null`. Métodos sin argumentos. | Instancia o booleano, respectivamente | Síncrona | Conserva la respuesta fallida y clasifica rangos 4xx y 5xx. |
| `prepararDatosCliente` | [utils/clientes.js](../../frontend/src/utils/clientes.js) | `Cliente` | `Borrador` | Síncrona | Selecciona y normaliza valores editables. |
| `obtenerCambios` | [utils/objetos.js](../../frontend/src/utils/objetos.js) | Original y modificación como objetos | Objeto parcial | Síncrona | Compara por clave con desigualdad estricta. |
| `separarErroresValidacion` | [utils/errores.js](../../frontend/src/utils/errores.js) | Objeto del error de validación | Objeto con mapa de errores y arreglo general | Síncrona | Normaliza cadenas y listas de mensajes. |

## 13. Estado actual y limitaciones

**Implementado.** CRUD completo de clientes, manejo de carga y errores en consultas, alta con acceso a la ficha, edición parcial, confirmación de borrado y estilos responsivos. El listado consulta toda la colección mediante `Cliente.objects.all()`, sin filtros, paginación ni orden explícito. El frontend carece de búsqueda, pantalla propia para rutas desconocidas y flujos de autenticación. Estos puntos describen el alcance actual.

### Diferencias de validación

| Campo | Formulario actual | Django y DRF |
| --- | --- | --- |
| Nombre y apellidos | Obligatorios, máximos de 100 y 150 caracteres. | Requeridos al crear, límites del modelo y validación de texto del serializer. |
| Teléfono | Obligatorio en ambos modos, máximo 20. `type="tel"` sin patrón propio. | Opcional, admite cadena vacía, máximo 20 y sin patrón telefónico propio. |
| Fecha de nacimiento | Obligatoria al registrar y opcional al editar. | Admite omisión o `null`. El serializer rechaza fechas futuras. |
| Fecha de inicio | Obligatoria en ambos modos. | Requerida al crear. La actualización parcial permite omitirla. |
| Género | Selector con vacío y códigos `H`, `M`, `O`, `P`. | Texto opcional de hasta 30 caracteres, sin conjunto de valores restringido en el modelo. |
| Suscripción | Selector obligatorio con `pro`, `plus`, `n`. | Texto opcional de hasta 20 caracteres, sin conjunto de valores restringido en el modelo. |
| Teléfono de contacto y correo | Opcionales. Máximo 20 para contacto y `type="email"` para correo. | Texto de hasta 20 para contacto y validación de `EmailField` para correo. Ambos aceptan vacío. |
| ID y edad | Se muestran como datos del servidor. | `id` es de solo lectura. `edad` se calcula con la fecha local y vale `null` si falta el nacimiento. |

[Modelo](../../backend/core/models.py) · [Serializer](../../backend/core/serializers.py) · [Formulario](../../frontend/src/components/FormularioCliente.jsx)

### Riesgos observados y posibles mejoras

| Hecho comprobado en el código | Consecuencia posible | Mejora a considerar |
| --- | --- | --- |
| Los efectos de listado y ficha carecen de limpieza o cancelación. | Al cambiar de ID, una respuesta antigua puede sustituir el cliente nuevo o retirar el indicador de carga antes de tiempo. En desarrollo, `StrictMode` puede provocar peticiones duplicadas. | Cancelar consultas o ignorar resultados obsoletos en la limpieza del efecto. |
| El efecto de la ficha reinicia cliente, error de carga y carga, pero conserva los estados de edición y borrado. | Si se reutiliza la página al cambiar de ID, puede reaparecer un modo o aviso perteneciente a la ficha anterior. | Vincular el reinicio de esos estados al cambio de ID o a la identidad de la ruta. |
| En modo consulta, Editar sigue visible durante DELETE. | Puede abrirse la edición mientras el borrado está en curso. Un fallo quedaría visible en la vista de consulta. | Coordinar las acciones mutuamente excluyentes mientras haya una mutación pendiente. |
| El backend admite valores de género y suscripción fuera de las opciones de los selectores. | Un registro existente puede abrirse con un valor que el selector no representa. Los campos requeridos en el formulario también pueden impedir un PATCH de un campo distinto. | Alinear opciones y obligatoriedad con el contrato de datos que se decida mantener. |
| Un 400 con claves ajenas a los controles se guarda como error por campo. | Puede quedar sin mensaje visible si ninguna clave coincide con un control y no hay error general. | Dar visibilidad general a mensajes de campos desconocidos. |
| La URL base está fija en localhost y la navegación usa `BrowserRouter`. | Otro entorno requiere su propia URL de API y el alojamiento debe servir la página de entrada al abrir rutas React directamente. | Configurar la URL por entorno y comprobar el fallback de rutas al desplegar. |

### Pruebas existentes

La suite de Django incluye listado, creación válida e inválida, campos opcionales y PATCH con persistencia y conservación de un campo omitido. En la suite revisada no hay pruebas específicas para GET de detalle, DELETE, rechazo de una fecha de nacimiento futura, ni CSRF con comprobaciones activadas. El frontend declara scripts de desarrollo, build, lint y preview, sin suite automatizada de componentes o flujos de navegador en el repositorio. La revisión de arquitectura se basa en lectura de código y de pruebas existentes. [Pruebas Django](../../backend/core/tests.py) · [Scripts frontend](../../frontend/package.json)
