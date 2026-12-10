from django.utils import timezone
from rest_framework import serializers

from core.models import Cliente


# Serializer para el modelo Cliente
class ClienteModelSerializer(serializers.ModelSerializer):
    # Se declara el campo "edad" como un campo que se calcula dentro del serializer
    edad = serializers.SerializerMethodField()

    # Se especifica el modelo asociado al serializer y sus campos
    class Meta:
        model = Cliente
        fields = "__all__"
        read_only_fields = ["id"]

    # Se define cómo calcular el campo "edad"
    def get_edad(self, obj: Cliente) -> int | None:
        if obj.fecha_nacimiento is None:
            return None

        hoy = timezone.localdate()
        nacimiento = obj.fecha_nacimiento

        edad = hoy.year - nacimiento.year

        if (hoy.month, hoy.day) < (nacimiento.month, nacimiento.day):
            edad -= 1

        return edad

    # Validación que impide el registro de fechas de nacimiento futuras
    def validate_fecha_nacimiento(self, value):
        if value is not None and value > timezone.localdate():
            raise serializers.ValidationError(
                "La fecha de nacimiento no puede ser futura"
            )

        return value
