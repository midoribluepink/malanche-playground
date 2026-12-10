from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.request import Request
from rest_framework.response import Response

from core.models import Cliente
from core.serializers import ClienteModelSerializer


# Función que entrega un token CSRF
@ensure_csrf_cookie
@api_view(["GET"])
def obtener_csrf(request):
    return Response({"mensaje": "Cookie CSRF configurada"})


# Vista principal para localhost:8000/clientes
@csrf_protect
@api_view(["GET", "POST"])
def listar_clientes(request: Request) -> Response:

    # Si es el método es GET muestra los clientes
    if request.method == "GET":
        cliente = Cliente.objects.all()
        serializer = ClienteModelSerializer(cliente, many=True)

        return Response(serializer.data)

    # Si el método no es GET, se deduce que es POST y valida los tipos con el serializer

    serializer = ClienteModelSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()

    return Response(serializer.data, status=status.HTTP_201_CREATED)


# Vista para gestionar a un cliente en específico
@csrf_protect
@api_view(["GET", "PATCH", "DELETE"])
def detalle_cliente(request: Request, id: int) -> Response:
    cliente = get_object_or_404(Cliente, pk=id)

    if request.method == "DELETE":
        cliente.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    # Si el método es patch se actualizan los datos del cliente según lo que se haya mandado
    if request.method == "PATCH":
        serializer = ClienteModelSerializer(cliente, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data)

    # Si el método no es PATCH ni DELETE se deduce que es GET y se envían los datos del cliente
    serializer = ClienteModelSerializer(cliente)
    return Response(serializer.data)
