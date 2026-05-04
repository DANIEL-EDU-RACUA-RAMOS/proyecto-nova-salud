# 🏥 Botica Nova Salud - Sistema de Gestión de Inventario y Ventas

![Versión](https://img.shields.io/badge/version-1.0.0-blue)
![Node.js](https://img.shields.io/badge/Node.js-18.x-green)
![React](https://img.shields.io/badge/React-18.x-blue)
![MySQL](https://img.shields.io/badge/MySQL-8.x-orange)

Sistema web completo para la gestión de inventario, ventas, alertas y atención al cliente para la **Botica Nova Salud**.

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Módulos del Sistema](#-módulos-del-sistema)
- [Tecnologías](#-tecnologías)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Configuración de la Base de Datos](#-configuración-de-la-base-de-datos)
- [Ejecución del Proyecto](#-ejecución-del-proyecto)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Credenciales de Prueba](#-credenciales-de-prueba)
- [Endpoints de la API](#-endpoints-de-la-api)
- [Capturas de Pantalla](#-capturas-de-pantalla)
- [Contribución](#-contribución)
- [Licencia](#-licencia)

## ✨ Características

- ✅ **Arquitectura desacoplada** (Frontend + Backend)
- ✅ **API REST** para comunicación
- ✅ **Autenticación JWT** con control de intentos
- ✅ **Roles de usuario** (Super Admin, Admin, Cliente)
- ✅ **Encriptación de contraseñas** con bcrypt
- ✅ **Diseño responsive** y moderno
- ✅ **Alertas en tiempo real**

## 📦 Módulos del Sistema

| Módulo | Descripción | Estado |
|--------|-------------|--------|
| **📦 Inventario** | CRUD de productos, control de stock, stock mínimo, fechas de vencimiento | ✅ Completado |
| **🛒 Ventas** | Carrito de compras, cálculo de IGV (18%), múltiples métodos de pago | ✅ Completado |
| **⚠️ Alertas** | Productos con stock bajo, productos por vencer, panel de productos críticos | ✅ Completado |
| **👥 Atención al Cliente** | Búsqueda rápida de productos, interfaz simple e intuitiva | ✅ Completado |
| **🔐 Seguridad** | Login con intentos fallidos, registro de usuarios, control de roles, bloqueo de cuentas | ✅ Completado |

## 🛠️ Tecnologías

### Frontend
| Tecnología | Versión | Uso |
|------------|---------|-----|
| React | 18.x | Librería principal |
| Vite | 8.x | Build tool |
| Axios | 1.x | Cliente HTTP |
| React Router DOM | 6.x | Enrutamiento |
| CSS-in-JS | - | Estilos personalizados |

### Backend
| Tecnología | Versión | Uso |
|------------|---------|-----|
| Node.js | 18.x | Entorno de ejecución |
| Express | 4.x | Framework web |
| MySQL2 | 3.x | Conexión a base de datos |
| JWT | 9.x | Autenticación |
| bcryptjs | 2.x | Encriptación de contraseñas |
| cors | 2.x | Middleware CORS |
| dotenv | 16.x | Variables de entorno |
| nodemon | 3.x | Recarga automática |

### Base de Datos
| Tecnología | Versión |
|------------|---------|
| MySQL | 8.x |

## 📋 Requisitos Previos

- [Node.js](https://nodejs.org/) (v18 o superior)
- [MySQL](https://www.mysql.com/) (v8 o superior) o XAMPP/WAMP
- [Git](https://git-scm.com/) (opcional, para clonar)
- Navegador web moderno

## 🚀 Instalación

### 1. Clonar el repositorio
```bash
git clone https://github.com/TU_USUARIO/proyecto-nova-salud.git
cd proyecto-nova-salud