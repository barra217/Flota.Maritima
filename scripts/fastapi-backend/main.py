"""
FastAPI Backend - Logistica App
================================
Ejecutar:  uvicorn main:app --reload
Docs:      http://localhost:8000/docs

Requisitos:
  pip install fastapi uvicorn pymysql sqlalchemy python-jose[cryptography] passlib[bcrypt] python-dotenv
"""

from fastapi import FastAPI, Depends, HTTPException, status, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field, field_validator
from datetime import date, datetime
from typing import Optional
import re

# --- JWT ---
from jose import JWTError, jwt
from passlib.context import CryptContext

SECRET_KEY = "tu-secret-key-cambiar-en-produccion"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

app = FastAPI(
    title="Logistica API",
    description="API RESTful para gestion de envios terrestres y maritimos",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# MODELOS PYDANTIC
# ============================================================

class LoginRequest(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    token: str
    token_type: str = "bearer"

class ClienteBase(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=150)
    email: str = Field(..., max_length=150)
    telefono: str = Field(..., max_length=30)
    direccion: str = Field(..., max_length=255)

class ClienteResponse(ClienteBase):
    id: int

class TipoProductoBase(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=100)
    descripcion: Optional[str] = None

class TipoProductoResponse(TipoProductoBase):
    id: int

class BodegaBase(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=150)
    direccion: str = Field(..., max_length=255)
    ciudad: str = Field(..., max_length=100)
    capacidad: int = Field(ge=0)

class BodegaResponse(BodegaBase):
    id: int

class PuertoBase(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=150)
    ubicacion: str = Field(..., max_length=255)
    pais: str = Field(..., max_length=100)
    capacidad: int = Field(ge=0)

class PuertoResponse(PuertoBase):
    id: int

class EnvioTerrestreBase(BaseModel):
    cliente_id: int
    tipo_producto_id: int
    cantidad: int = Field(gt=0)
    fecha_entrega: date
    bodega_id: int
    precio_envio: float = Field(gt=0)
    placa: str = Field(..., max_length=6)
    numero_guia: str = Field(..., max_length=10)

    @field_validator("placa")
    @classmethod
    def validar_placa(cls, v: str) -> str:
        if not re.match(r"^[A-Z]{3}\d{3}$", v.upper()):
            raise ValueError("Placa debe tener formato ABC123 (3 letras + 3 digitos)")
        return v.upper()

    @field_validator("numero_guia")
    @classmethod
    def validar_guia(cls, v: str) -> str:
        if not re.match(r"^[A-Za-z0-9]{10}$", v):
            raise ValueError("Numero de guia debe ser alfanumerico de 10 caracteres")
        return v.upper()

class EnvioTerrestreResponse(BaseModel):
    id: int
    cliente_id: int
    tipo_producto_id: int
    cantidad: int
    fecha_registro: date
    fecha_entrega: date
    bodega_id: int
    precio_envio: float
    placa: str
    numero_guia: str
    precio_normal: float
    descuento: float
    precio_final: float

class EnvioMaritimoBase(BaseModel):
    cliente_id: int
    tipo_producto_id: int
    cantidad: int = Field(gt=0)
    fecha_entrega: date
    puerto_id: int
    precio_envio: float = Field(gt=0)
    numero_flota: str = Field(..., max_length=8)
    numero_guia: str = Field(..., max_length=10)

    @field_validator("numero_flota")
    @classmethod
    def validar_flota(cls, v: str) -> str:
        if not re.match(r"^[A-Z]{3}\d{4}[A-Z]$", v.upper()):
            raise ValueError("Numero de flota debe tener formato ABC1234D")
        return v.upper()

    @field_validator("numero_guia")
    @classmethod
    def validar_guia(cls, v: str) -> str:
        if not re.match(r"^[A-Za-z0-9]{10}$", v):
            raise ValueError("Numero de guia debe ser alfanumerico de 10 caracteres")
        return v.upper()

class EnvioMaritimoResponse(BaseModel):
    id: int
    cliente_id: int
    tipo_producto_id: int
    cantidad: int
    fecha_registro: date
    fecha_entrega: date
    puerto_id: int
    precio_envio: float
    numero_flota: str
    numero_guia: str
    precio_normal: float
    descuento: float
    precio_final: float


# ============================================================
# AUTENTICACION JWT
# ============================================================

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    from datetime import timedelta
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Token invalido")
        return username
    except JWTError:
        raise HTTPException(status_code=401, detail="Token invalido o expirado")


@app.post("/api/auth/login", response_model=TokenResponse)
def login(req: LoginRequest):
    """
    Autenticacion: verifica usuario/contraseña y retorna JWT Bearer Token.
    En produccion, verificar contra la tabla 'usuarios' con bcrypt:
      user = db.query(Usuario).filter(Usuario.username == req.username).first()
      if not user or not pwd_context.verify(req.password, user.password):
          raise HTTPException(401, "Credenciales invalidas")
    """
    # Demo simplificado:
    if req.username != "admin" or req.password != "admin123":
        raise HTTPException(status_code=401, detail="Credenciales invalidas")
    token = create_access_token(data={"sub": req.username})
    return TokenResponse(token=token)


# ============================================================
# ENDPOINTS CLIENTES
# ============================================================

@app.get("/api/clientes", response_model=list[ClienteResponse])
def listar_clientes(_user: str = Depends(verify_token)):
    # db.query(Cliente).all()
    pass

@app.post("/api/clientes", response_model=ClienteResponse, status_code=201)
def crear_cliente(data: ClienteBase, _user: str = Depends(verify_token)):
    # nuevo = Cliente(**data.model_dump())
    # db.add(nuevo); db.commit(); db.refresh(nuevo)
    pass

@app.put("/api/clientes/{id}", response_model=ClienteResponse)
def actualizar_cliente(id: int, data: ClienteBase, _user: str = Depends(verify_token)):
    # cliente = db.query(Cliente).get(id)
    # if not cliente: raise HTTPException(404, "Cliente no encontrado")
    pass

@app.delete("/api/clientes/{id}", status_code=204)
def eliminar_cliente(id: int, _user: str = Depends(verify_token)):
    pass


# ============================================================
# ENDPOINTS TIPOS DE PRODUCTO
# ============================================================

@app.get("/api/tipos-producto", response_model=list[TipoProductoResponse])
def listar_tipos(_user: str = Depends(verify_token)):
    pass

@app.post("/api/tipos-producto", response_model=TipoProductoResponse, status_code=201)
def crear_tipo(data: TipoProductoBase, _user: str = Depends(verify_token)):
    pass

@app.put("/api/tipos-producto/{id}", response_model=TipoProductoResponse)
def actualizar_tipo(id: int, data: TipoProductoBase, _user: str = Depends(verify_token)):
    pass

@app.delete("/api/tipos-producto/{id}", status_code=204)
def eliminar_tipo(id: int, _user: str = Depends(verify_token)):
    pass


# ============================================================
# ENDPOINTS BODEGAS
# ============================================================

@app.get("/api/bodegas", response_model=list[BodegaResponse])
def listar_bodegas(_user: str = Depends(verify_token)):
    pass

@app.post("/api/bodegas", response_model=BodegaResponse, status_code=201)
def crear_bodega(data: BodegaBase, _user: str = Depends(verify_token)):
    pass

@app.put("/api/bodegas/{id}", response_model=BodegaResponse)
def actualizar_bodega(id: int, data: BodegaBase, _user: str = Depends(verify_token)):
    pass

@app.delete("/api/bodegas/{id}", status_code=204)
def eliminar_bodega(id: int, _user: str = Depends(verify_token)):
    pass


# ============================================================
# ENDPOINTS PUERTOS
# ============================================================

@app.get("/api/puertos", response_model=list[PuertoResponse])
def listar_puertos(_user: str = Depends(verify_token)):
    pass

@app.post("/api/puertos", response_model=PuertoResponse, status_code=201)
def crear_puerto(data: PuertoBase, _user: str = Depends(verify_token)):
    pass

@app.put("/api/puertos/{id}", response_model=PuertoResponse)
def actualizar_puerto(id: int, data: PuertoBase, _user: str = Depends(verify_token)):
    pass

@app.delete("/api/puertos/{id}", status_code=204)
def eliminar_puerto(id: int, _user: str = Depends(verify_token)):
    pass


# ============================================================
# ENDPOINTS ENVIOS TERRESTRES
# ============================================================

def calcular_descuento_terrestre(cantidad: int, precio: float):
    """5% de descuento si cantidad > 10"""
    descuento = precio * 0.05 if cantidad > 10 else 0
    return precio, descuento, precio - descuento

@app.get("/api/envios-terrestres", response_model=list[EnvioTerrestreResponse])
def listar_envios_terrestres(
    cliente_id: Optional[int] = Query(None),
    tipo_producto_id: Optional[int] = Query(None),
    fecha_desde: Optional[date] = Query(None),
    fecha_hasta: Optional[date] = Query(None),
    _user: str = Depends(verify_token),
):
    """
    Listar envios terrestres con filtros opcionales.
    query = db.query(EnvioTerrestre)
    if cliente_id: query = query.filter(EnvioTerrestre.cliente_id == cliente_id)
    if tipo_producto_id: query = query.filter(EnvioTerrestre.tipo_producto_id == tipo_producto_id)
    if fecha_desde: query = query.filter(EnvioTerrestre.fecha_registro >= fecha_desde)
    if fecha_hasta: query = query.filter(EnvioTerrestre.fecha_registro <= fecha_hasta)
    return query.all()
    """
    pass

@app.post("/api/envios-terrestres", response_model=EnvioTerrestreResponse, status_code=201)
def crear_envio_terrestre(data: EnvioTerrestreBase, _user: str = Depends(verify_token)):
    """
    Crear envio terrestre con calculo automatico de descuento.
    precio_normal, descuento, precio_final = calcular_descuento_terrestre(data.cantidad, data.precio_envio)
    envio = EnvioTerrestre(
        **data.model_dump(),
        fecha_registro=date.today(),
        precio_normal=precio_normal,
        descuento=descuento,
        precio_final=precio_final,
    )
    db.add(envio); db.commit(); db.refresh(envio)
    return envio
    """
    pass

@app.put("/api/envios-terrestres/{id}", response_model=EnvioTerrestreResponse)
def actualizar_envio_terrestre(id: int, data: EnvioTerrestreBase, _user: str = Depends(verify_token)):
    pass

@app.delete("/api/envios-terrestres/{id}", status_code=204)
def eliminar_envio_terrestre(id: int, _user: str = Depends(verify_token)):
    pass


# ============================================================
# ENDPOINTS ENVIOS MARITIMOS
# ============================================================

def calcular_descuento_maritimo(cantidad: int, precio: float):
    """3% de descuento si cantidad > 10"""
    descuento = precio * 0.03 if cantidad > 10 else 0
    return precio, descuento, precio - descuento

@app.get("/api/envios-maritimos", response_model=list[EnvioMaritimoResponse])
def listar_envios_maritimos(
    cliente_id: Optional[int] = Query(None),
    tipo_producto_id: Optional[int] = Query(None),
    fecha_desde: Optional[date] = Query(None),
    fecha_hasta: Optional[date] = Query(None),
    _user: str = Depends(verify_token),
):
    pass

@app.post("/api/envios-maritimos", response_model=EnvioMaritimoResponse, status_code=201)
def crear_envio_maritimo(data: EnvioMaritimoBase, _user: str = Depends(verify_token)):
    """
    Crear envio maritimo con calculo automatico de descuento.
    precio_normal, descuento, precio_final = calcular_descuento_maritimo(data.cantidad, data.precio_envio)
    envio = EnvioMaritimo(
        **data.model_dump(),
        fecha_registro=date.today(),
        precio_normal=precio_normal,
        descuento=descuento,
        precio_final=precio_final,
    )
    db.add(envio); db.commit(); db.refresh(envio)
    return envio
    """
    pass

@app.put("/api/envios-maritimos/{id}", response_model=EnvioMaritimoResponse)
def actualizar_envio_maritimo(id: int, data: EnvioMaritimoBase, _user: str = Depends(verify_token)):
    pass

@app.delete("/api/envios-maritimos/{id}", status_code=204)
def eliminar_envio_maritimo(id: int, _user: str = Depends(verify_token)):
    pass
