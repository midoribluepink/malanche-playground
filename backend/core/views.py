from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.request import Request
from rest_framework.response import Response

from core.models import Cliente, Comentario
from core.serializers import ClienteModelSerializer, ComentarioModelSerializer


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


# ---- API COMENTARIOS HECHA EN DRF PARA REFRENCIA --------
# ---------------------------------------------------------


# Vista principal para localhost:8000/comentarios
@csrf_protect
@api_view(["GET", "POST"])
def listar_comentarios(request: Request) -> Response:

    # Si el método es GET consulta los comentarios
    if request.method == "GET":
        comentarios = Comentario.objects.all()
        serializer = ComentarioModelSerializer(comentarios, many=True)

        return Response(serializer.data)

    # Si el método no es GET, se deduce que es POST y aplica las validaciones del serializer
    serializer = ComentarioModelSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()

    return Response(serializer.data, status=status.HTTP_201_CREATED)
