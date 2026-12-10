from datetime import date

from django.test import TestCase
from rest_framework import status

from core.models import Cliente


# ---- PRUEBAS AUTOMATIZADAS PARA LA API CLIENTES ------
# ------------------------------------------------------
class ClientesTest(TestCase):
    # Datos de prueba de la base de datos
    def setUp(self):
        self.cliente = Cliente.objects.create(
            nombre="Carlos",
            apellidos="Guzmán Salcedo",
            telefono="5598341284",
            fecha_inicio=date(2026, 12, 7),
            fecha_nacimiento=date(1990, 6, 15),
            genero="Masculino",
            telefono_contacto="5598341285",
            suscripcion="Mensual",
            correo="carlos@example.com",
        )

    # Prueba del método GET para obtener los clientes
    def test_listar_clientes(self):
        url = "/clientes/"

        respuesta = self.client.get(url)

        datos_respuesta = respuesta.json()

        # Se comprueba un código de estado exitoso
        self.assertEqual(respuesta.status_code, status.HTTP_200_OK)

        # Se comprueba que la cantidad de datos son los que hay en la base de datos
        self.assertEqual(len(datos_respuesta), 1)

        # Se comprueba que se regresó el cliente de la base de datos
        self.assertEqual(datos_respuesta[0]["nombre"], "Carlos")
        campos_nuevos = {
            "fecha_nacimiento": "1990-06-15",
            "genero": "Masculino",
            "telefono_contacto": "5598341285",
            "suscripcion": "Mensual",
            "correo": "carlos@example.com",
        }
        for campo, valor in campos_nuevos.items():
            with self.subTest(campo=campo):
                self.assertEqual(datos_respuesta[0][campo], valor)

    def test_detalle_cliente_actualiza_y_persiste_varios_campos(self):
        url = f"/clientes/{self.cliente.pk}/"
        cambios = {
            "nombre": "José Carlos",
            "telefono": "5551234567",
            "correo": "carlos.nuevo@example.com",
            "fecha_nacimiento": "1990-06-16",
        }

        respuesta = self.client.patch(url, cambios, content_type="application/json")

        self.assertEqual(respuesta.status_code, status.HTTP_200_OK)
        datos = respuesta.json()
        self.cliente.refresh_from_db()
        valores_guardados = {**cambios, "fecha_nacimiento": date(1990, 6, 16)}
        for campo, valor in cambios.items():
            with self.subTest(campo=campo):
                self.assertEqual(datos[campo], valor)
                self.assertEqual(getattr(self.cliente, campo), valores_guardados[campo])
        self.assertEqual(self.cliente.apellidos, "Guzmán Salcedo")

    def test_crear_cliente(self):
        url = "/clientes/"

        # Datos de prueba
        datos = {
            "nombre": "Ana",
            "apellidos": "Martínez",
            "telefono": "5592353243",
            "fecha_inicio": "2026-12-07",
        }

        # Se construye la petición POST con los datos anteriores
        respuesta = self.client.post(
            url,
            datos,
            content_type="application/json",
        )

        # Se comprueba que el código de estado sea correcto
        self.assertEqual(respuesta.status_code, status.HTTP_201_CREATED)

        # Se comprueba que ahora haya dos clientes en la base de datos
        self.assertEqual(Cliente.objects.count(), 2)

        # Se comprueba que el registro nuevo persista en la base de datos
        self.assertTrue(Cliente.objects.filter(nombre="Ana").exists())

    def test_crear_cliente_invalido(self):
        url = "/clientes/"

        casos = [
            ({"apellidos": "García López"}, "nombre"),
            ({"nombre": "Arturo"}, "apellidos"),
            ({"nombre": "a" * 102, "apellidos": "García López"}, "nombre"),
            (
                {"nombre": "Arturo", "apellidos": "García López", "telefono": "5" * 22},
                "telefono",
            ),
        ]

        for datos, campo in casos:
            with self.subTest(campo=campo):
                datos["fecha_inicio"] = "2026-12-07"
                respuesta = self.client.post(url, datos, content_type="application/json")
                self.assertEqual(respuesta.status_code, status.HTTP_400_BAD_REQUEST)
                self.assertEqual(set(respuesta.json()), {campo})
                self.assertEqual(Cliente.objects.count(), 1)

        for cuerpo in ('{"nombre": "Arturo", "apellidos": "García López}', 34):
            with self.subTest(cuerpo=cuerpo):
                respuesta = self.client.post(url, cuerpo, content_type="application/json")
                self.assertEqual(respuesta.status_code, status.HTTP_400_BAD_REQUEST)
                self.assertEqual(Cliente.objects.count(), 1)

    def test_crear_cliente_con_campos_nuevos_omitidos_o_vacios(self):
        valores_esperados = {
            "fecha_nacimiento": None,
            "genero": "",
            "telefono_contacto": "",
            "suscripcion": "",
            "correo": "",
        }

        for campos_opcionales in ({}, valores_esperados):
            with self.subTest(campos_opcionales=campos_opcionales):
                datos = {
                    "nombre": "Ana",
                    "apellidos": "Martínez",
                    "fecha_inicio": "2026-12-07",
                    **campos_opcionales,
                }
                respuesta = self.client.post(
                    "/clientes/", datos, content_type="application/json"
                )
                self.assertEqual(respuesta.status_code, status.HTTP_201_CREATED)
                cuerpo = respuesta.json()
                cliente = Cliente.objects.get(pk=cuerpo["id"])
                for campo, valor in valores_esperados.items():
                    self.assertEqual(cuerpo[campo], valor, campo)
                    self.assertEqual(getattr(cliente, campo), valor, campo)

    def test_crear_cliente_con_campos_nuevos_validos(self):
        campos_nuevos = {
            "fecha_nacimiento": "2000-02-29",
            "genero": "g" * 30,
            "telefono_contacto": "5" * 20,
            "suscripcion": "s" * 20,
            "correo": "ana@example.com",
        }
        datos = {
            "nombre": "Ana",
            "apellidos": "Martínez",
            "fecha_inicio": "2026-12-07",
            **campos_nuevos,
        }
        respuesta = self.client.post(
            "/clientes/", datos, content_type="application/json"
        )
        self.assertEqual(respuesta.status_code, status.HTTP_201_CREATED)
        cuerpo = respuesta.json()
        cliente = Cliente.objects.get(pk=cuerpo["id"])
        self.assertEqual(cliente.fecha_nacimiento, date(2000, 2, 29))
        for campo, valor in campos_nuevos.items():
            with self.subTest(campo=campo):
                self.assertEqual(cuerpo[campo], valor)
                if campo != "fecha_nacimiento":
                    self.assertEqual(getattr(cliente, campo), valor)

    def test_rechazar_campos_nuevos_invalidos(self):
        casos = [
            ("fecha_nacimiento", "2001-02-29"),
            ("genero", "g" * 31),
            ("telefono_contacto", "5" * 21),
            ("suscripcion", "s" * 21),
            ("correo", "ana-sin-arroba"),
            ("correo", "a" * 64 + "@" + ".".join(["b" * 63] * 3) + ".com"),
            ("genero", None),
            ("telefono_contacto", None),
            ("suscripcion", None),
            ("correo", None),
        ]

        for campo, valor in casos:
            with self.subTest(campo=campo, valor=valor):
                datos = {
                    "nombre": "Ana",
                    "apellidos": "Martínez",
                    "fecha_inicio": "2026-12-07",
                    campo: valor,
                }
                respuesta = self.client.post(
                    "/clientes/", datos, content_type="application/json"
                )
                self.assertEqual(respuesta.status_code, status.HTTP_400_BAD_REQUEST)
                self.assertEqual(set(respuesta.json()), {campo})
                self.assertEqual(Cliente.objects.count(), 1)
