# LOTO Digital - Frontend

Frontend responsivo para el Sistema de Bloqueo y Etiquetado (LOTO) Digital desarrollado con React, Vite y Tailwind CSS.

## 🚀 Características

- **Interfaz Responsiva**: Diseño adaptable para dispositivos móviles, tablets y escritorio
- **Autenticación Segura**: Sistema de login con JWT tokens
- **Dashboard Interactivo**: Visualización de estadísticas y métricas en tiempo real
- **Gestión de Equipos**: CRUD completo para equipos industriales
- **Control de Bloqueos**: Gestión de bloqueos LOTO con estados y seguimiento
- **Registros FS-82**: Administración de registros de rotura de candados
- **Gestión de Usuarios**: Panel de administración para usuarios (solo admin)
- **Notificaciones**: Sistema de alertas y notificaciones en tiempo real

## 🛠️ Tecnologías

- **React 18**: Framework principal
- **Vite**: Build tool y servidor de desarrollo
- **Tailwind CSS**: Framework de estilos utilitarios
- **React Router**: Navegación SPA
- **React Query**: Gestión de estado del servidor
- **React Hook Form**: Manejo de formularios
- **Axios**: Cliente HTTP
- **Lucide React**: Iconografía
- **React Hot Toast**: Notificaciones
- **Framer Motion**: Animaciones

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Construir para producción
npm run build

# Vista previa de producción
npm run preview
```

## 🌐 URLs

- **Desarrollo**: http://localhost:3000
- **API Backend**: http://localhost:8000/api (proxy configurado)

## 📁 Estructura del Proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── Layout/         # Componentes de layout (Header, Sidebar)
│   └── UI/             # Componentes de interfaz (Modal, Badge, etc.)
├── contexts/           # Contextos de React (Auth)
├── hooks/              # Hooks personalizados
├── pages/              # Páginas de la aplicación
├── services/           # Servicios API
├── App.jsx             # Componente principal
├── main.jsx            # Punto de entrada
└── index.css           # Estilos globales
```

## 🔐 Autenticación

El sistema utiliza JWT tokens para la autenticación:

- Los tokens se almacenan en localStorage
- Interceptores de Axios manejan automáticamente la autorización
- Redirección automática al login cuando el token expira

### Credenciales de Prueba

```
Admin:      admin@empresa.com / password
Supervisor: supervisor@empresa.com / password
Trabajador: trabajador@empresa.com / password
```

## 📱 Diseño Responsivo

- **Mobile First**: Diseño optimizado para móviles
- **Breakpoints**: sm (640px), md (768px), lg (1024px), xl (1280px)
- **Sidebar Colapsable**: Navegación adaptativa
- **Tablas Responsivas**: Scroll horizontal en dispositivos pequeños

## 🎨 Sistema de Diseño

### Colores

- **Primary**: Azul (#3b82f6)
- **Success**: Verde (#22c55e)
- **Warning**: Amarillo (#f59e0b)
- **Danger**: Rojo (#ef4444)

### Componentes

- **Botones**: Variantes primary, secondary, danger, success, warning
- **Badges**: Estados visuales para equipos y bloqueos
- **Cards**: Contenedores de contenido con sombras
- **Modales**: Overlays para formularios y confirmaciones

## 🔄 Gestión de Estado

- **React Query**: Cache y sincronización de datos del servidor
- **Context API**: Estado global de autenticación
- **Local State**: useState para estado de componentes

## 📊 Páginas Principales

1. **Login**: Autenticación de usuarios
2. **Dashboard**: Resumen y estadísticas
3. **Equipos**: Gestión de equipos industriales
4. **Bloqueos**: Control de bloqueos LOTO
5. **Registros FS-82**: Administración de registros
6. **Usuarios**: Gestión de usuarios (solo admin)
7. **Perfil**: Configuración del usuario

## 🚧 Estado Actual

✅ **Completado**:
- Configuración base del proyecto
- Sistema de autenticación
- Layout responsivo
- Página de login
- Dashboard con estadísticas
- Página de equipos (estructura básica)
- Servicios API
- Componentes UI básicos

🔄 **En Desarrollo**:
- Formularios completos para CRUD
- Gestión completa de bloqueos
- Registros FS-82 detallados
- Gestión de usuarios
- Notificaciones en tiempo real
- Reportes y exportación

## 🔧 Configuración

### Variables de Entorno

El frontend se conecta automáticamente al backend a través del proxy configurado en `vite.config.js`.

### Proxy API

```javascript
proxy: {
  '/api': {
    target: 'http://localhost:8000',
    changeOrigin: true,
    secure: false,
  }
}
```

## 📝 Scripts Disponibles

- `npm run dev`: Servidor de desarrollo
- `npm run build`: Construcción para producción
- `npm run preview`: Vista previa de producción
- `npm run lint`: Linting con ESLint

## 🤝 Contribución

1. Fork del proyecto
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📄 Licencia

Este proyecto es parte del Sistema LOTO Digital para seguridad industrial.