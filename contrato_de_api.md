# Contrato de API de clientes

Implementación de referencia: `backend-r` (`9e702d2`).

## Conexión local

- **Backend:** `http://localhost:8000`.

- **Frontend:** `http://localhost:5173`, origen autorizado tanto por CORS como por la configuración CSRF. CORS admite peticiones con credenciales. Usa `localhost` en ambos servicios para que el flujo de cookies coincida con esta configuración.

- **Formato:** envía `Accept: application/json` para recibir JSON y `Content-Type: application/json` cuando envíes un cuerpo JSON. DRF también habilita por defecto la interfaz navegable en HTML y los parsers de formularios.

- **Autenticación:** las vistas de la API permiten acceso anónimo. DRF mantiene sus autenticadores predeterminados de sesión y HTTP Basic. React puede consumir estas operaciones sin enviar un encabezado `Authorization`.

- **CSRF:** `POST /clientes/` requiere la cookie `csrftoken` y un token válido en `X-CSRFToken`, incluso sin sesión. Primero llama a `GET /csrf/` con `credentials: "include"`. Después lee `csrftoken` y envía el encabezado y `credentials: "include"` en el `POST`. Los `GET` y `OPTIONS` no requieren token CSRF.


| URL | Métodos de la operación | Método adicional |
| --- | --- | --- |
| `/csrf/` | `GET` | `OPTIONS` |
| `/clientes/` | `GET`, `POST` | `OPTIONS` |


`OPTIONS` devuelve metadatos de DRF con `200 OK`. Una solicitud previa de CORS del navegador puede recibir directamente del middleware un `200` sin cuerpo. Ambas rutas llevan barra final. El listado de clientes carece de filtros y paginación. DRF admite `?format=json` como selector de formato.

## `GET /csrf/` para crear clientes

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

Django usa `CharField` para `nombre`, `apellidos` y `telefono`. El teléfono admite una cadena vacía. La clave primaria `id` es un `BigAutoField` y `fecha_inicio` es un `DateField` sin valor predeterminado.

`ClienteModelSerializer` expone los cinco campos. La columna Entrada describe el cuerpo de `POST /clientes/`.

| Campo | Tipo | Entrada | Validación o valor |
| --- | --- | --- | --- |
| `nombre` | Cadena | Obligatorio | Entre 1 y 100 caracteres tras recortar espacios en los extremos. |
| `apellidos` | Cadena | Obligatorio | Entre 1 y 150 caracteres tras recortar espacios en los extremos. |
| `telefono` | Cadena | Opcional | Hasta 20 caracteres tras recortar espacios. Puede ser `""` y puede omitirse. Si se omite al crear, se devuelve `""`. Sin validación de formato telefónico. |
| `id` | Entero | Solo lectura | Lo genera la base de datos. |
| `fecha_inicio` | Cadena de fecha | Obligatorio | El frontend debe enviar una fecha válida en formato `AAAA-MM-DD`. |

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
    "fecha_inicio": "2026-12-07"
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
{"id":1,"nombre":"Ana","apellidos":"Martínez","telefono":"5550000000","fecha_inicio":"2026-12-07"}
```

**`400 Bad Request`** si falta un campo obligatorio, un valor incumple las reglas o el cuerpo es inválido. Por ejemplo, al enviar solo `{"nombre":"Ana"}`, la respuesta de validación tiene esta forma. El texto predeterminado de DRF puede variar según el idioma.

```json
{"apellidos":["This field is required."],"fecha_inicio":["This field is required."]}
```

## Errores que debe manejar React

| Estado | Operaciones | Causa y forma de la respuesta |
| --- | --- | --- |
| `400 Bad Request` | `POST /clientes/` | Los errores de campos usan claves con listas de mensajes. Un JSON bien formado cuyo valor superior no es un objeto puede devolver `non_field_errors`. Un JSON mal formado devuelve un objeto con `detail` al solicitar JSON. |
| `403 Forbidden` | `POST /clientes/` | La protección CSRF puede rechazar la petición si falta la cookie o el token, si no coinciden o si el origen no es válido. Django puede devolver HTML antes de que intervenga DRF. |
| `405 Method Not Allowed` | `/clientes/` y `/csrf/` | Método fuera de los admitidos cuando la petición llega al despachador de DRF. Incluye la cabecera `Allow` y, al solicitar JSON, un objeto con `detail`. En `/clientes/`, un método inseguro puede recibir `403` antes de llegar a esta comprobación. |
| `406 Not Acceptable` | `/clientes/` y `/csrf/` | DRF no puede producir un formato aceptado por la petición. |
| `415 Unsupported Media Type` | `POST /clientes/` | DRF no dispone de un parser compatible con el tipo de contenido del cuerpo. |
| `500 Internal Server Error` | `/clientes/` y `/csrf/` | Fallo inesperado del servidor. No hay un esquema JSON de error garantizado. |

Comprueba el estado y el `Content-Type` antes de llamar a `response.json()`, especialmente cuando recibas un `403`.
