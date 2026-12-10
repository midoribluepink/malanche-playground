from django.db import models


# Modelo de base de datos para los clientes
class Cliente(models.Model):
    nombre = models.CharField(max_length=100)
    apellidos = models.CharField(max_length=150)
    telefono = models.CharField(max_length=20, blank=True)
    fecha_nacimiento = models.DateField(null=True, blank=True)
    genero = models.CharField(max_length=30, blank=True)
    telefono_contacto = models.CharField(max_length=20, blank=True)
    fecha_inicio = models.DateField()
    suscripcion = models.CharField(max_length=20, blank=True)
    correo = models.EmailField(blank=True)

    # Previsualización del objeto Cliente
    def __str__(self):
        return f"{self.nombre} {self.apellidos}"


# ---- MODELO COMENTARIO PARA LA API ANTIGUA --------------
# ---------------------------------------------------------
class Comentario(models.Model):
    texto = models.TextField()
    """
    El campo texto es requerido (required=True) y no acepta
    cadenas vacías (blank=False) para evitar que DRF acepte como 
    válidos JSON mal formados.
    """

    # Previsualización del objeto Comentario
    def __str__(self):
        return f"{self.texto[:25]}"
