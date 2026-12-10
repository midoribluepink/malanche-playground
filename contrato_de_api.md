# Contrato de API de clientes

Implementación de referencia: `backend-r/detalle-cliente` (`fde41f5`). Este contrato describe los cambios de esa rama, que aún no están integrados en `main`.

## Conexión local

- **Backend:** `http://localhost:8000`.

- **Frontend:** `http://localhost:5173`, origen autorizado tanto por CORS como por la configuración CSRF. CORS admite peticiones con credenciales. Usa `localhost` en ambos servicios para que el flujo de cookies coincida con esta configuración.

- **Formato:** envía `Accept: application/json` para recibir JSON y `Content-Type: application/json` cuando envíes un cuerpo JSON. DRF también habilita por defecto la interfaz navegable en HTML y los parsers de formularios.

- **Autenticación:** las vistas de la API permiten acceso anónimo. DRF mantiene sus autenticadores predeterminados de sesión y HTTP Basic. React puede consumir estas operaciones sin enviar un encabezado `Authorization`.

- **CSRF:** `POST /clientes/`, `PATCH /clientes/{id}/` y `DELETE /clientes/{id}/` requieren la cookie `csrftoken` y un token válido en `X-CSRFToken`, incluso sin sesión. Primero llama a `GET /csrf/` con `credentials: "include"`. Después lee `csrftoken` y envía el encabezado y `credentials: "include"` en la petición que modifica datos. Los `GET` y `OPTIONS` no requieren token CSRF.


| URL | Métodos de la operación | Método adicional |
| --- | --- | --- |
| `/csrf/` | `GET` | `OPTIONS` |
| `/clientes/` | `GET`, `POST` | `OPTIONS` |
| `/clientes/{id}/` | `GET`, `PATCH`, `DELETE` | `OPTIONS` |


`OPTIONS` devuelve metadatos de DRF con `200 OK`. Una solicitud previa de CORS del navegador puede recibir directamente del middleware un `200` sin cuerpo. Todas las rutas llevan barra final. La ruta `/comentarios/` se eliminó en la implementación de referencia. El listado de clientes carece de filtros y paginación. DRF admite `?format=json` como selector de formato.

## `GET /csrf/` para las operaciones de escritura

Solicita la cookie CSRF. Entrada: sin cuerpo ni parámetros obligatorios. Acceso anónimo.

**Petición desde React**

```js
await fetch("http://localhost:8000/csrf/", {
  credentials: "include",
  headers: { Accept: "application/json" },
});
```

**`200 OK`**

```json
{"mensaje":"Cookie CSRF configurada"}
```

Django envía `csrftoken` mediante `Set-Cookie`. El valor del token se obtiene de la cookie, mientras que el JSON contiene el mensaje.

## Modelo `Cliente`

`ClienteModelSerializer` expone los campos de la tabla. La columna Entrada indica cuáles deben enviarse en `POST /clientes/`. En `PATCH` se validan los campos editables que se envían.

| Campo | Tipo | Entrada | Validación o valor |
| --- | --- | --- | --- |
| `nombre` | Cadena | Obligatorio | Entre 1 y 100 caracteres tras recortar espacios en los extremos. |
| `apellidos` | Cadena | Obligatorio | Entre 1 y 150 caracteres tras recortar espacios en los extremos. |
| `telefono` | Cadena | Opcional | Hasta 20 caracteres tras recortar espacios. Puede ser `""` y puede omitirse. Si se omite al crear, se devuelve `""`. Sin validación de formato telefónico. |
| `id` | Entero | Solo lectura | Lo genera la base de datos. |
| `fecha_inicio` | Cadena de fecha | Obligatorio | El frontend debe enviar una fecha válida en formato `AAAA-MM-DD`. |
| `fecha_nacimiento` | Cadena de fecha o `null` | Opcional | Fecha válida en formato `AAAA-MM-DD`, igual o anterior a la fecha local del backend. Admite `null` y toma ese valor si se omite al crear. |
| `edad` | Entero o `null` | Solo lectura | Años cumplidos según la fecha local del backend al generar la respuesta. Si `fecha_nacimiento` es `null`, devuelve `null`. |
| `genero` | Cadena | Opcional | Hasta 30 caracteres. Admite `""` y se guarda así si se omite al crear. |
| `telefono_contacto` | Cadena | Opcional | Hasta 20 caracteres, sin validación de formato telefónico. Admite `""` y se guarda así si se omite al crear. |
| `suscripcion` | Cadena | Opcional | Hasta 20 caracteres. Admite `""` y se guarda así si se omite al crear. |
| `correo` | Cadena | Opcional | Correo válido de hasta 254 caracteres o `""`. Si se omite al crear, se devuelve `""`. |

Los campos de texto rechazan `null`. DRF puede convertir números JSON a texto en estos campos. Desde React, envía cadenas para preservar valores como un teléfono con ceros iniciales. Los campos de solo lectura y las claves ajenas al serializador se ignoran al procesar la entrada.

## `GET /clientes/`

Devuelve todos los clientes. Entrada: sin cuerpo ni parámetros obligatorios. Acceso anónimo y sin token CSRF. No hay orden explícito.

**Petición:** `GET /clientes/` con `Accept: application/json`.

**`200 OK`**

```json
[
  {
    "id": 1,
    "nombre": "Ana",
    "apellidos": "Martínez",
    "telefono": "5550000000",
    "fecha_nacimiento": null,
    "edad": null,
    "genero": "",
    "telefono_contacto": "",
    "fecha_inicio": "2026-12-07",
    "suscripcion": "",
    "correo": ""
  }
]
```

Una lista sin registros se representa con `[]`.

## `POST /clientes/`

Crea un cliente. Acceso anónimo con CSRF obligatorio. Envía un objeto JSON según la tabla del modelo.

**Petición:** `POST /clientes/` con `Accept: application/json`, `Content-Type: application/json`, cookie `csrftoken` y encabezado `X-CSRFToken`.

```json
{"nombre":"Ana","apellidos":"Martínez","telefono":"5550000000","fecha_inicio":"2026-12-07"}
```

**`201 Created`**

```json
{
  "id": 1,
  "nombre": "Ana",
  "apellidos": "Martínez",
  "telefono": "5550000000",
  "fecha_nacimiento": null,
  "edad": null,
  "genero": "",
  "telefono_contacto": "",
  "fecha_inicio": "2026-12-07",
  "suscripcion": "",
  "correo": ""
}
```

**`400 Bad Request`** si falta un campo obligatorio, un valor incumple las reglas o el cuerpo es inválido. Por ejemplo, al enviar solo `{"nombre":"Ana"}`, la respuesta de validación tiene esta forma. El texto predeterminado de DRF puede variar según el idioma.

```json
{"apellidos":["This field is required."],"fecha_inicio":["This field is required."]}
```

Si en `POST` o `PATCH` se envía una fecha de nacimiento posterior a la fecha local del backend, la API devuelve `400 Bad Request` con un error en el campo.

```json
{"fecha_nacimiento":["La fecha de nacimiento no puede ser futura"]}
```

## `GET /clientes/{id}/`

Recupera un cliente por su ID entero. Devuelve `200 OK` con un objeto como el de la respuesta de creación. Si no existe el cliente, devuelve `404 Not Found`.

## `PATCH /clientes/{id}/`

Actualiza los campos enviados y conserva los valores de los campos omitidos. Envía un objeto JSON con `Content-Type: application/json`, la cookie `csrftoken` y el encabezado `X-CSRFToken`. Usa `null` para borrar la fecha de nacimiento o `""` para vaciar un campo de texto opcional.

```json
{"telefono_contacto":"5551234567","correo":"ana@example.com","fecha_nacimiento":"1995-05-10"}
```

Devuelve `200 OK` con el objeto completo actualizado, incluida la edad calculada a partir de la fecha de nacimiento resultante. Si algún valor es inválido, devuelve `400 Bad Request`. Si no existe el cliente, devuelve `404 Not Found`.

## `DELETE /clientes/{id}/`

Elimina el cliente indicado. Envía la cookie `csrftoken` y el encabezado `X-CSRFToken`. Devuelve `204 No Content` con cuerpo vacío. Si no existe el cliente, devuelve `404 Not Found`.

## Errores que debe manejar React

| Estado | Operaciones | Causa y forma de la respuesta |
| --- | --- | --- |
| `400 Bad Request` | `POST /clientes/`, `PATCH /clientes/{id}/` | Los errores de campos usan claves con listas de mensajes. Un JSON bien formado cuyo valor superior no es un objeto puede devolver `non_field_errors`. Un JSON mal formado devuelve un objeto con `detail` al solicitar JSON. |
| `403 Forbidden` | `POST`, `PATCH`, `DELETE` | La protección CSRF puede rechazar la petición si falta la cookie o el token, si no coinciden o si el origen no es válido. Django puede devolver HTML antes de que intervenga DRF. |
| `404 Not Found` | `GET`, `PATCH`, `DELETE` de detalle | No existe un cliente con el ID solicitado. La respuesta JSON de la vista contiene `detail`. |
| `405 Method Not Allowed` | Todas las rutas documentadas | Método fuera de los admitidos cuando la petición llega al despachador de DRF. Incluye la cabecera `Allow` y, al solicitar JSON, un objeto con `detail`. En las rutas de clientes, un método inseguro puede recibir `403` antes de llegar a esta comprobación. |
| `406 Not Acceptable` | Todas las rutas documentadas | DRF no puede producir un formato aceptado por la petición. |
| `415 Unsupported Media Type` | `POST /clientes/`, `PATCH /clientes/{id}/` | DRF no dispone de un parser compatible con el tipo de contenido del cuerpo. |
| `500 Internal Server Error` | Todas las rutas documentadas | Fallo inesperado del servidor. No hay un esquema JSON de error garantizado. |

Comprueba el estado y el `Content-Type` antes de llamar a `response.json()`, especialmente cuando recibas un `403`. Ante un `204`, omite la lectura del cuerpo.
