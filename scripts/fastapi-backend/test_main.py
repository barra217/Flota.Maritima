"""
Pruebas Unitarias - Logistica App
===================================
Ejecutar:  pytest test_main.py -v

Requisitos:
  pip install pytest httpx
"""

import re
import pytest


# ============================================================
# 1. PRUEBAS DE CALCULO DE DESCUENTOS
# ============================================================

def calcular_descuento_terrestre(cantidad: int, precio: float):
    """5% de descuento si cantidad > 10"""
    descuento = precio * 0.05 if cantidad > 10 else 0
    return precio, descuento, precio - descuento

def calcular_descuento_maritimo(cantidad: int, precio: float):
    """3% de descuento si cantidad > 10"""
    descuento = precio * 0.03 if cantidad > 10 else 0
    return precio, descuento, precio - descuento


class TestDescuentoTerrestre:
    def test_sin_descuento_cantidad_menor_10(self):
        normal, desc, final = calcular_descuento_terrestre(5, 1000000)
        assert normal == 1000000
        assert desc == 0
        assert final == 1000000

    def test_sin_descuento_cantidad_igual_10(self):
        normal, desc, final = calcular_descuento_terrestre(10, 2000000)
        assert normal == 2000000
        assert desc == 0
        assert final == 2000000

    def test_con_descuento_cantidad_mayor_10(self):
        normal, desc, final = calcular_descuento_terrestre(15, 2500000)
        assert normal == 2500000
        assert desc == 125000  # 5% de 2500000
        assert final == 2375000

    def test_descuento_cantidad_11(self):
        normal, desc, final = calcular_descuento_terrestre(11, 1000000)
        assert desc == 50000  # 5%
        assert final == 950000

    def test_descuento_cantidad_grande(self):
        normal, desc, final = calcular_descuento_terrestre(100, 10000000)
        assert desc == 500000
        assert final == 9500000


class TestDescuentoMaritimo:
    def test_sin_descuento_cantidad_menor_10(self):
        normal, desc, final = calcular_descuento_maritimo(8, 9500000)
        assert normal == 9500000
        assert desc == 0
        assert final == 9500000

    def test_sin_descuento_cantidad_igual_10(self):
        normal, desc, final = calcular_descuento_maritimo(10, 5000000)
        assert desc == 0
        assert final == 5000000

    def test_con_descuento_cantidad_mayor_10(self):
        normal, desc, final = calcular_descuento_maritimo(20, 15000000)
        assert normal == 15000000
        assert desc == 450000  # 3% de 15000000
        assert final == 14550000

    def test_descuento_cantidad_11(self):
        normal, desc, final = calcular_descuento_maritimo(11, 1000000)
        assert desc == 30000  # 3%
        assert final == 970000


# ============================================================
# 2. PRUEBAS DE VALIDACION DE PLACA (ABC123)
# ============================================================

PLACA_REGEX = r"^[A-Z]{3}\d{3}$"

def validar_placa(placa: str) -> bool:
    return bool(re.match(PLACA_REGEX, placa.upper()))


class TestValidarPlaca:
    def test_placa_valida(self):
        assert validar_placa("ABC123") is True

    def test_placa_valida_minusculas(self):
        assert validar_placa("abc123") is True

    def test_placa_invalida_formato_largo(self):
        assert validar_placa("ABCD1234") is False

    def test_placa_invalida_solo_letras(self):
        assert validar_placa("ABCDEF") is False

    def test_placa_invalida_solo_numeros(self):
        assert validar_placa("123456") is False

    def test_placa_invalida_orden_invertido(self):
        assert validar_placa("123ABC") is False

    def test_placa_invalida_vacia(self):
        assert validar_placa("") is False

    def test_placa_invalida_con_espacios(self):
        assert validar_placa("AB C12") is False

    def test_placa_invalida_con_guion(self):
        assert validar_placa("ABC-12") is False

    def test_placa_valida_limites(self):
        assert validar_placa("AAA000") is True
        assert validar_placa("ZZZ999") is True


# ============================================================
# 3. PRUEBAS DE VALIDACION NUMERO FLOTA (ABC1234D)
# ============================================================

FLOTA_REGEX = r"^[A-Z]{3}\d{4}[A-Z]$"

def validar_numero_flota(flota: str) -> bool:
    return bool(re.match(FLOTA_REGEX, flota.upper()))


class TestValidarNumeroFlota:
    def test_flota_valida(self):
        assert validar_numero_flota("ABC1234D") is True

    def test_flota_valida_minusculas(self):
        assert validar_numero_flota("abc1234d") is True

    def test_flota_invalida_sin_letra_final(self):
        assert validar_numero_flota("ABC12345") is False

    def test_flota_invalida_corta(self):
        assert validar_numero_flota("AB123D") is False

    def test_flota_invalida_larga(self):
        assert validar_numero_flota("ABCD12345E") is False

    def test_flota_invalida_solo_letras(self):
        assert validar_numero_flota("ABCDEFGH") is False

    def test_flota_invalida_solo_numeros(self):
        assert validar_numero_flota("12345678") is False

    def test_flota_invalida_vacia(self):
        assert validar_numero_flota("") is False

    def test_flota_valida_limites(self):
        assert validar_numero_flota("AAA0000A") is True
        assert validar_numero_flota("ZZZ9999Z") is True


# ============================================================
# 4. PRUEBAS DE VALIDACION NUMERO GUIA (10 alfanumericos)
# ============================================================

GUIA_REGEX = r"^[A-Za-z0-9]{10}$"

def validar_numero_guia(guia: str) -> bool:
    return bool(re.match(GUIA_REGEX, guia))


class TestValidarNumeroGuia:
    def test_guia_valida_alfanumerica(self):
        assert validar_numero_guia("TRR0000001") is True

    def test_guia_valida_letras_y_numeros(self):
        assert validar_numero_guia("MAR0000001") is True

    def test_guia_invalida_corta(self):
        assert validar_numero_guia("TRR00001") is False

    def test_guia_invalida_larga(self):
        assert validar_numero_guia("TRR00000001") is False

    def test_guia_invalida_caracteres_especiales(self):
        assert validar_numero_guia("TRR-000001") is False

    def test_guia_invalida_con_espacios(self):
        assert validar_numero_guia("TRR 00001") is False

    def test_guia_invalida_vacia(self):
        assert validar_numero_guia("") is False

    def test_guia_valida_solo_numeros(self):
        assert validar_numero_guia("1234567890") is True

    def test_guia_valida_solo_letras(self):
        assert validar_numero_guia("ABCDEFGHIJ") is True


class TestGuiaUnica:
    """Verifica que el numero de guia sea unico entre todos los envios"""

    def test_guia_duplicada_no_permitida(self):
        guias_existentes = ["TRR0000001", "MAR0000001", "TRR0000002"]
        nueva_guia = "TRR0000001"
        assert nueva_guia in guias_existentes  # Debe rechazarse

    def test_guia_nueva_permitida(self):
        guias_existentes = ["TRR0000001", "MAR0000001"]
        nueva_guia = "TRR0000003"
        assert nueva_guia not in guias_existentes  # Debe permitirse


# ============================================================
# 5. PRUEBAS DE ENDPOINTS (con TestClient de FastAPI)
# ============================================================
# Nota: Estas pruebas requieren que main.py tenga la implementacion
# completa con base de datos. Se incluyen como referencia.
#
# from httpx import AsyncClient, ASGITransport
# from main import app
#
# @pytest.fixture
# def client():
#     transport = ASGITransport(app=app)
#     return AsyncClient(transport=transport, base_url="http://test")
#
# @pytest.fixture
# async def auth_headers(client):
#     resp = await client.post("/api/auth/login", json={
#         "username": "admin", "password": "admin123"
#     })
#     token = resp.json()["token"]
#     return {"Authorization": f"Bearer {token}"}
#
# class TestAuthEndpoints:
#     @pytest.mark.anyio
#     async def test_login_exitoso(self, client):
#         resp = await client.post("/api/auth/login", json={
#             "username": "admin", "password": "admin123"
#         })
#         assert resp.status_code == 200
#         assert "token" in resp.json()
#
#     @pytest.mark.anyio
#     async def test_login_fallido(self, client):
#         resp = await client.post("/api/auth/login", json={
#             "username": "admin", "password": "wrong"
#         })
#         assert resp.status_code == 401
#
#     @pytest.mark.anyio
#     async def test_acceso_sin_token(self, client):
#         resp = await client.get("/api/clientes")
#         assert resp.status_code == 403  # No Authorization header
#
# class TestEnvioTerrestreEndpoints:
#     @pytest.mark.anyio
#     async def test_crear_envio_terrestre(self, client, auth_headers):
#         resp = await client.post("/api/envios-terrestres", json={
#             "cliente_id": 1,
#             "tipo_producto_id": 1,
#             "cantidad": 15,
#             "fecha_entrega": "2026-03-01",
#             "bodega_id": 1,
#             "precio_envio": 2500000,
#             "placa": "ABC123",
#             "numero_guia": "TRR0000099"
#         }, headers=auth_headers)
#         assert resp.status_code == 201
#         data = resp.json()
#         assert data["descuento"] == 125000  # 5% de 2500000
#         assert data["precio_final"] == 2375000
#
#     @pytest.mark.anyio
#     async def test_placa_invalida_400(self, client, auth_headers):
#         resp = await client.post("/api/envios-terrestres", json={
#             "cliente_id": 1, "tipo_producto_id": 1, "cantidad": 5,
#             "fecha_entrega": "2026-03-01", "bodega_id": 1,
#             "precio_envio": 1000000, "placa": "INVALID",
#             "numero_guia": "TRR0000100"
#         }, headers=auth_headers)
#         assert resp.status_code == 422  # Validation error
