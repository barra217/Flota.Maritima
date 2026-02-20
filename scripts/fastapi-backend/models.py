"""
Modelos SQLAlchemy - Mapeo de tablas MySQL
==========================================
Estos modelos corresponden al esquema definido en mysql-schema.sql
"""

from sqlalchemy import Column, Integer, String, Text, Date, DECIMAL, Boolean, TIMESTAMP, Enum, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False)
    password = Column(String(255), nullable=False)
    nombre = Column(String(100), nullable=False)
    rol = Column(Enum("admin", "operador"), nullable=False, default="operador")
    activo = Column(Boolean, nullable=False, default=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())


class Cliente(Base):
    __tablename__ = "clientes"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(150), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    telefono = Column(String(30), nullable=False)
    direccion = Column(String(255), nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    envios_terrestres = relationship("EnvioTerrestre", back_populates="cliente")
    envios_maritimos = relationship("EnvioMaritimo", back_populates="cliente")


class TipoProducto(Base):
    __tablename__ = "tipos_producto"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(100), unique=True, nullable=False)
    descripcion = Column(Text)
    created_at = Column(TIMESTAMP, server_default=func.now())


class Bodega(Base):
    __tablename__ = "bodegas"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(150), nullable=False)
    direccion = Column(String(255), nullable=False)
    ciudad = Column(String(100), nullable=False)
    capacidad = Column(Integer, nullable=False, default=0)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    envios = relationship("EnvioTerrestre", back_populates="bodega")


class Puerto(Base):
    __tablename__ = "puertos"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(150), nullable=False)
    ubicacion = Column(String(255), nullable=False)
    pais = Column(String(100), nullable=False)
    capacidad = Column(Integer, nullable=False, default=0)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    envios = relationship("EnvioMaritimo", back_populates="puerto")


class EnvioTerrestre(Base):
    __tablename__ = "envios_terrestres"

    id = Column(Integer, primary_key=True, autoincrement=True)
    cliente_id = Column(Integer, ForeignKey("clientes.id"), nullable=False)
    tipo_producto_id = Column(Integer, ForeignKey("tipos_producto.id"), nullable=False)
    cantidad = Column(Integer, nullable=False)
    fecha_registro = Column(Date, nullable=False)
    fecha_entrega = Column(Date, nullable=False)
    bodega_id = Column(Integer, ForeignKey("bodegas.id"), nullable=False)
    precio_envio = Column(DECIMAL(15, 2), nullable=False)
    placa = Column(String(6), nullable=False)
    numero_guia = Column(String(10), unique=True, nullable=False)
    precio_normal = Column(DECIMAL(15, 2), nullable=False)
    descuento = Column(DECIMAL(15, 2), nullable=False, default=0)
    precio_final = Column(DECIMAL(15, 2), nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    cliente = relationship("Cliente", back_populates="envios_terrestres")
    bodega = relationship("Bodega", back_populates="envios")
    tipo_producto = relationship("TipoProducto")


class EnvioMaritimo(Base):
    __tablename__ = "envios_maritimos"

    id = Column(Integer, primary_key=True, autoincrement=True)
    cliente_id = Column(Integer, ForeignKey("clientes.id"), nullable=False)
    tipo_producto_id = Column(Integer, ForeignKey("tipos_producto.id"), nullable=False)
    cantidad = Column(Integer, nullable=False)
    fecha_registro = Column(Date, nullable=False)
    fecha_entrega = Column(Date, nullable=False)
    puerto_id = Column(Integer, ForeignKey("puertos.id"), nullable=False)
    precio_envio = Column(DECIMAL(15, 2), nullable=False)
    numero_flota = Column(String(8), nullable=False)
    numero_guia = Column(String(10), unique=True, nullable=False)
    precio_normal = Column(DECIMAL(15, 2), nullable=False)
    descuento = Column(DECIMAL(15, 2), nullable=False, default=0)
    precio_final = Column(DECIMAL(15, 2), nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    cliente = relationship("Cliente", back_populates="envios_maritimos")
    puerto = relationship("Puerto", back_populates="envios")
    tipo_producto = relationship("TipoProducto")
