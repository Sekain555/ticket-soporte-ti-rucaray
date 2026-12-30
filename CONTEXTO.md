# CONTEXTO — Sistema Tickets Rucaray (Frontend)

## Stack tecnológico

| Tecnología | Versión | Rol |
|---|---|---|
| Angular | 20.x | Framework principal SPA |
| Ionic | 8.x | UI components responsivos |
| TypeScript | 5.x | Lenguaje principal |
| RxJS | 7.x | Programación reactiva (Observables) |
| Angular Router | 20.x | Navegación con lazy loading |
| Angular HttpClient | 20.x | Comunicación REST con el backend |
| angular-calendar | Latest | Vista calendario en Agenda de Mantenciones |
| date-fns | Latest | Utilidades de fecha requeridas por angular-calendar |

**Versión actual:** `1.8.0`
**Compatibilidad backend:** `1.5.0`

---

## Arquitectura

SPA con arquitectura en capas:

1. **Presentation Layer** — Page components (una página = un módulo lazy-loaded)
2. **Shared Components** — `ComponentsModule` con componentes reutilizables (ej. `HeaderComponent`)
3. **Service Layer** — Lógica de negocio e integración con API
4. **Guards** — Protección de rutas por autenticación (`AuthGuard`)
5. **Interceptors** — Manejo global de errores HTTP (`AuthInterceptor`)
6. **Infrastructure** — `localStorage` para sesión, Service Worker para PWA

Todos los servicios son `providedIn: 'root'` (singletons globales).

---

## Rutas principales

| Ruta | Componente | Guard |
|---|---|---|
| `/login` | `LoginPage` | ❌ |
| `/panel-principal` | `PanelPrincipalPage` | ✅ AuthGuard |
| `/nuevo-ticket` | `NuevoTicketPage` | ✅ AuthGuard |
| `/mis-tickets` | `MisTicketsPage` | ✅ AuthGuard |
| `/detalle-ticket/:id_ticket` | `DetalleTicketPage` | ✅ AuthGuard |
| `/agenda-mantenimiento` | `AgendaMantenimientoPage` | ✅ AuthGuard |
| `/programar-mantenimiento` | `ProgramarMantenimientoPage` | ✅ AuthGuard |
| `/detalle-agenda-mant/:id_mantencion` | `DetalleAgendaMantPage` | ✅ AuthGuard |
| `/listado-dispositivos` | `ListadoDispositivosPage` | ✅ AuthGuard |
| `/detalle-dispositivo/:id_dispositivo` | `DetalleDispositivoPage` | ✅ AuthGuard |
| `/perfil` y `/perfil/:id_usuario` | `PerfilPage` | ✅ AuthGuard (`/perfil/:id` solo para admin; otro rol vuelve a `/perfil`) |
| `/panel-admin` (+ `/usuarios`, `/sla`, `/tipos-dispositivo`, `/auditoria`, `/tokens`) | `PanelAdminPage` | ✅ AuthGuard + rol `admin` (la página redirige si no lo es) |

---

## Servicios core

### AuthService
- Autenticación usuario/contraseña contra el backend
- Almacena en `localStorage`: token JWT, `id_usuario`, nombre, apellido, correo, usuario, rol, tema
- `isLoggedIn()` verifica presencia de token
- `logout()` limpia `localStorage`

### TicketService
- CRUD de tickets vía HTTP
- Retorna Observables para integración reactiva

### MantencionService
- CRUD de mantenciones vía HTTP
- Métodos: `crearMantencion()`, `listarMantenciones()`, `obtenerMantencionPorId()`, `actualizarEstadoMantencion()`, `reprogramarMantencion()`, `obtenerFeedMantencion()`, `agregarComentarioMantencion()`

### DispositivoService
- CRUD de dispositivos informáticos vía HTTP
- Métodos: `listarDispositivos()`, `obtenerDispositivoPorId()`, `crearDispositivo()`, `actualizarDispositivo()`

### AdminService
- Cliente HTTP del panel admin: usuarios (listar con inactivos, crear, editar, estado, reset de contraseña), catálogo SLA, catálogo de tipos de dispositivo y auditoría

### HistorialService
- Cliente HTTP del historial de acciones: `listarAcciones()` (catálogo para filtros y etiquetas) y `obtenerHistorial(idUsuario, filtros)` (paginado, con filtro por acción y rango de fechas)

### HorarioService
- Cliente HTTP del horario de disponibilidad: `obtenerMiHorario()`, `guardarMiHorario()`, `quitarMiHorario()`, `obtenerDisponibilidad(idUsuario)` y `textoVuelve()` (texto "vuelve a atender el …")

### JornadaService
- Cliente HTTP de la jornada laboral: `obtener()`, `guardar()`, `cambiarTurnoNoche()`, feriados y `confirmarFueraDeJornada()` (advertencia al agendar o reprogramar)

### PermissionsService
- Verifica permisos por rol para controlar elementos UI
- Roles: `admin`, `soporte`, `usuario`
- Incluye `canAccessAdminPanel()` (solo admin). La matriz completa rol × acción vive en el CONTEXTO del backend y es la fuente de verdad: la UI solo oculta controles, el backend decide
- Lee rol desde `localStorage` dinámicamente

### AuthGuard
- Verifica `isLoggedIn()` antes de permitir navegación
- Redirige a `/login` si no hay token

### AuthInterceptor
- Intercepta todas las respuestas HTTP
- Detecta error 401 → ejecuta `logout()` y redirige a `/login`

---

## Sesión y autenticación

- Token JWT almacenado en `localStorage`
- Expiración: 8 horas (manejada por el backend)
- Guard bloquea navegación sin token
- Interceptor expulsa al usuario cuando el token expira durante el uso
- Datos de sesión: `token`, `id_usuario`, `nombre`, `apellido`, `correo`, `usuario`, `rol`, `tema`

---

## Flujo de usuario

```
/login → /panel-principal → /nuevo-ticket → (crear) → /detalle-ticket/:id
                          → /mis-tickets → /detalle-ticket/:id
                          → /agenda-mantenimiento → /programar-mantenimiento
                                                  → /detalle-agenda-mant/:id
                          → /listado-dispositivos → /detalle-dispositivo/:id
```

---

## Módulos principales

### Tickets
- Listado con filtro por estado, ordenamiento y paginación
- Creación con redirección automática al detalle tras crear
- Detalle con feed de actividades, cambio de estado, categoría SLA editable
- Semáforo SLA (verde/amarillo/rojo) en listado y detalle
- Mensaje "Sin tickets" cuando no hay resultados

### Agenda de Mantenciones
- Vista Lista: filtro por período (Hoy/Semana/Mes) y estado, navegación ←→
- Vista Calendario: vistas Mes/Semana con angular-calendar, eventos con color por estado
- Switch Lista/Calendario con botones pill personalizados
- Detalle con feed, formulario de reprogramación inline, acciones por rol

### Panel de administración (solo admin)
- Acceso desde la tarjeta "Administración" del panel principal
- Pestañas pill: Usuarios, SLA, Dispositivos (catálogo de tipos), Auditoría
- Usuarios: listado con inactivos, búsqueda, alta/edición, inhabilitar/reactivar y reset de contraseña. No permite inhabilitarse ni cambiarse el rol a sí mismo
- SLA y Dispositivos: alta, edición y activar/desactivar
- Auditoría: lista cronológica con "Cargar más"
- Los selects de tipo de equipo (filtro del listado y edición de detalle) leen el catálogo activo

- Pestaña "Tokens" (`/panel-admin/tokens`): accesos del asistente con dueño, estado, vencimiento y último uso; despliega sus consultas y permite anularlos. No genera tokens
- Pestaña "Jornada" (`/panel-admin/jornada`): admin y directivo. El directivo ve solo esta pestaña. Sin jornada guardada se propone lunes a viernes 08:00–18:00, que no se aplica hasta pulsar "Guardar"
- El estado del SLA usa `sla_porcentaje_usado` (horas laborables) cuando el backend lo envía

### Perfil e historial de acciones
- "Mi perfil" se abre desde el menú del avatar (ActionSheet del header) y muestra los datos del usuario y su historial
- Historial: acciones sobre tickets, dispositivos y mantenciones, de la más reciente a la más antigua, con "Cargar más", filtro por tipo de acción y rango de fechas, y enlace a la entidad
- Un admin abre el perfil de cualquier usuario con "Ver historial" en Panel admin → Usuarios (`/perfil/:id_usuario`)
- No incluye inicios de sesión ni las acciones de `auditoria_admin` (esas siguen en Panel admin → Auditoría)
- Solo en el perfil propio de soporte y admin: sección "Mi horario de disponibilidad" (días de la semana con hasta dos franjas; guardar o quitar). Sin horario guardado la persona se considera siempre disponible. Al abrirla por primera vez se propone lunes a viernes 08:00–13:00 y 14:00–18:00, que no se guarda hasta pulsar "Guardar"
- Detalle del ticket: si el técnico asignado está fuera de su horario (y el ticket no está cerrado) se muestra una advertencia bajo "Técnico asignado" con cuándo vuelve; al asignar (admin o soporte a sí mismo) se pide confirmación si el técnico elegido está fuera de horario. La disponibilidad la calcula el backend (`disponibilidad_asignado`)

### Inventario de Dispositivos
- Grilla 6 columnas desktop / 3 móvil con iconos por tipo (PC/Notebook)
- Filtro por tipo y búsqueda por área
- Ordenamiento por nombre, área o IP
- Detalle con formulario de edición inline para admin/soporte

---

## Tema Rucaray

Colores tomados del logo, transversales a los sistemas de Rucaray. Se definen en `src/theme/variables.scss`. El modo oscuro sigue la configuración del dispositivo.

| Uso | Claro | Oscuro |
|---|---|---|
| Fondo / tarjetas / ventanas emergentes | blanco | `#0F1324` / `#181E36` / `#212947` |
| Texto / texto secundario | negro / `#5F6368` | `#EEF0F8` / `#A3A9C2` |
| Barra superior | `#0A1E5A` | `#0A1E5A` |
| Acción principal (`primary`), texto blanco | `#0A1E5A` | `#4C6CD6` |
| Enlaces y contornos | `#0A1E5A` | `#8EA2F0` |
| Éxito (`success`) | `#157A3B`, texto blanco | `#4CC27A`, texto `#0F1324` |
| Advertencia (`warning`), texto oscuro | `#F8D80A` (como texto o ícono: `#6B5A00`) | `#F8D80A` |
| Peligro (`danger`) | `#C62828`, texto blanco | `#F27474`, texto `#0F1324` |

En pantallas nuevas se usan las variables de Ionic (`--ion-color-*`) o el atributo `color`, sin colores fijos. Las clases `.ion-color-*` de Ionic fijan `--ion-color-base` con `!important`.

## Convenciones de UI

- **Filtros** — fuera de card, directamente sobre el contenido (patrón "Mis tickets")
- **Switch de vistas** — botones pill personalizados (`.switch-pill` / `.pill-btn`)
- **Avatares en feed** — `width: 32px; height: 32px` definido en SCSS del componente
- **Cards del panel principal** — con sticker ilustrativo y navegación al módulo
- **Detección de plataforma** — `ion-datetime` en móvil, `input` nativo en desktop para fechas/horas

---

## Conexión con backend

URL base de la API en `src/environments/environment*.ts` (`apiBaseUrl`; en desarrollo `http://127.0.0.1:8000`). Los servicios la consumen desde `environment`.

---

## PWA

- Configurada con `manifest.webmanifest` y service worker
- **Estado:** base configurada, no declarada operativa en producción aún

---

## Estado del roadmap

### DONE ✅
- Autenticación con login
- Flujo completo de tickets: listado, creación, detalle
- Paginación, filtro y ordenamiento de tickets
- Control de permisos por rol (PermissionsService)
- SLA: tipos de problema, semáforo, toast diferenciado, visualización en detalle
- Agenda de Mantenciones completa (Cards 1-7 + 3.1 + 3.2)
- Inventario de Dispositivos Informáticos (MVP)
- Fix: foto de perfil sobredimensionada en feed de mantenciones
- Switch Lista/Calendario: mejora visual con botones pill
- AuthGuard + AuthInterceptor para protección de sesión
- Redirección al detalle al crear ticket
- Mensaje "Sin tickets" si no hay resultados
- Normalización de tamaño de cards en panel principal
- Barra de búsqueda por términos en Mis tickets (título, descripción, N° ticket)
- Mostrar quién creó el ticket en el listado
- Editar información de ticket con control por rol
- Restringir campos obligatorios al crear ticket
- Generar PDF de reporte por ticket (html2pdf.js, frontend-only)
- Función de asignación de tickets con control por rol
- Notificaciones in-app (polling + BD + campana + badge + popover + sonido)
- Etiquetar usuarios en comentarios @ (menciones con modal, notificación y email diferenciado)
- Panel admin: usuarios, catálogos SLA y tipos de dispositivo, auditoría
- Tipos de equipo dinámicos desde el catálogo en dispositivos
- Perfil del usuario con historial de acciones (propio y, para admin, de cualquier usuario)
- Horario de disponibilidad de soporte y admin, con advertencia al ver o asignar tickets
- Rol `directivo` (consulta y participación): sin controles de gestión; "Editar ticket" solo en los propios abiertos y comentario en mantenciones solo en las propias. La restricción real está en el backend

### BACKLOG (ver Trello para orden completo)
- Unificación del flujo de acceso a tickets (Hub de Funciones)
- Funciones completas para "admin"
- Horarios de disponibilidad de soporte
- En dispositivos considerar programas y sistemas
- Vista alternativa listado en dispositivos
- KPI y Reportes SLA (múltiples cards)
- Evaluaciones y solucionadores rápidos
- Infraestructura: URL en environments, CORS en .env, endpoints sin auth, PWA, chat

---

## Pendientes técnicos conocidos

- Verificar en Trello si la card "Mover URL base del backend a environments" sigue vigente: la URL ya se lee desde `environments`
- `environment.prod.ts` debe apuntar a la URL real del backend antes de un build de producción
- PWA operativa pendiente de activación formal en producción

---

## Decisiones de arquitectura

| Decisión | Razón |
|---|---|
| Lazy loading por módulo | Optimiza bundle inicial y startup |
| `ComponentsModule` compartido | Evita duplicación de componentes UI |
| Servicios en root | Singleton global, evita múltiples instancias |
| `localStorage` para sesión | Persistencia simple sin backend de sesión |
| `PermissionsService` centralizado | Control de acceso uniforme en toda la UI |
| AuthGuard + AuthInterceptor | Guard bloquea navegación; interceptor expulsa en 401 |
| Filtrado por período 100% frontend | Sin llamadas extra al backend al navegar entre períodos |
| Detección de plataforma para fechas | ion-datetime en móvil, input nativo en desktop |
| Historial en una página `/perfil` única, con id opcional | La misma pantalla sirve al usuario (su historial) y al admin (el de otro); el backend decide quién puede ver qué (403) |
| Panel admin como módulo lazy con rutas hijas | Cada sección se carga bajo demanda y el acceso es solo para admin (la seguridad real está en el backend) |

---

## Notas de desarrollo

- Rama principal de desarrollo: `dev`
- Rama de producción: `main`
- Flujo: `feature/nombre` → squash & merge a `dev`
- Angular actualizado a 20.x (requerido por angular-calendar)
- angular-calendar + date-fns instalados como dependencias
- Import CSS angular-calendar: `@import "../node_modules/angular-calendar/css/angular-calendar.css"` (ruta absoluta requerida)
- `npm install` puede requerir `--legacy-peer-deps` por conflictos de versiones
- Deepwiki disponible en `deepwiki.com/Sekain555/[repo]`