# Graph Report - astra-notify  (2026-11-24)

## Corpus Check
- 426 files · ~115,342 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .ico 1)

## Summary
- 1977 nodes · 6586 edges · 122 communities (74 shown, 48 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.85)
- Token cost: 131,006 input · 0 output

## Community Hubs (Navigation)
- Audiences Contacts & Lists
- Email Image Library
- SMS Routes Admin
- Email Campaigns
- Shared UI Data Tables
- Email Accounts UI
- Email Design Blocks Model
- Global Error & Public Layout
- Email Send Composer
- SMS Accounts Admin
- Auth Session & Navbar
- SMS Account Models
- SMS Admin Pages
- Architecture Docs (READMEs)
- Email Admin Pages
- SMS Notification Sending
- Email Brand Components
- SMS Providers Admin
- Protected Layout & Audiences
- Email Deliveries Admin
- SMS Message Types
- SMS Templates Form
- Send History & Queue
- Shared Notification Fields
- Runtime Dependencies
- Email Accounts Actions
- Email Notification Sending
- Template Versions & Approval
- Email Routes Admin
- Editor Gallery & HTML Gen
- Radix UI Dependencies
- Email Templates Actions
- Email Routes & Provider Forms
- Email Delivery Models
- Section Layouts
- Email Providers Admin
- Email Template Variables
- Visual Email Editor
- Editor Canvas
- Auth.js OIDC Config
- Template Edit & Versions Pages
- Dev Dependencies
- SMS Template Preview
- Editor Field Controls
- Cache Refresh Actions
- Email Template Form
- Email Quality Analyzer
- Server Fetch Clients
- Campaign & Template Stats Pages
- Login Page
- Editor Component Library
- Unsubscribe (Bajas) Flow
- Email Delivery History Pages
- Tracking Time Series Chart
- Email Message Types
- SMS Services Admin
- SMS Send History
- TypeScript Config
- Server Entry & Cache Tags
- Language Redux Slice
- Root Layout & Next Config
- Email Admin Nav & Badges
- Template Quality Panel
- Email Admin Constants
- Email Services Admin
- Home Menu
- Brand Design Settings
- SMS History Filters
- NextAuth Session Provider
- Locale Layout & React Query
- Env Check Instrumentation
- Email Summary Dashboard
- NPM Scripts
- Redux Root Reducer
- PostCSS Config
- Auth Docs Concepts
- BFF Query Layer Docs
- Global CSS Types
- Base Entity
- Dependency: autoprefixer
- Dependency: axios
- Dependency: class-variance-authority
- Dependency: classnames
- Dependency: lodash
- Dependency: next-redux-wrapper
- Dependency: 86
- Dependency: 87
- Dependency: 88
- Dependency: 89
- Dependency: 90
- Dependency: 91
- Dependency: 92
- Dependency: 93
- Dependency: 94
- Dependency: 95
- Dependency: 96
- Dependency: 97
- Dependency: 98
- Dependency: 99
- Dependency: 100
- Dependency: 101
- Dependency: react-redux
- Dependency: 103
- Dependency: tailwind-merge
- Dependency: tailwindcss
- Dependency: tailwindcss-animate
- Dependency: 107
- Dependency: 108
- Dependency: vaul
- Next/Vercel Logos
- Middleware & Optional Login
- NextAuth Route Handlers
- File Icon
- Globe Icon
- Window Icon

## God Nodes (most connected - your core abstractions)
1. `react` - 106 edges
2. `handleError()` - 94 edges
3. `Link` - 75 edges
4. `next` - 70 edges
5. `react-icons` - 63 edges
6. `ejecutarAccion()` - 56 edges
7. `server-only` - 42 edges
8. `ErrorCarga()` - 36 edges
9. `EmptyState()` - 31 edges
10. `ejecutarAccion()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `SMS send endpoints (/v1/sms/send, batch, envios)` --conceptually_related_to--> `Send queue (envios, 202 + polling)`  [AMBIGUOUS]
  server/domains/notificaciones/README.md → README.md
- `ContactosPage()` --calls--> `ErrorCarga()`  [EXTRACTED]
  app/[locale]/(protected)/administre/audiencias/contactos/page.tsx → modules/administre/email/shared/components/error-carga.tsx
- `ListasPage()` --calls--> `ErrorCarga()`  [EXTRACTED]
  app/[locale]/(protected)/administre/audiencias/listas/page.tsx → modules/administre/email/shared/components/error-carga.tsx
- `SupresionesPage()` --calls--> `SupresionesManager()`  [EXTRACTED]
  app/[locale]/(protected)/administre/audiencias/supresiones/page.tsx → modules/administre/audiencias/components/supresiones-manager.tsx
- `RefrescarCacheButton()` --calls--> `refrescarCacheEmailServerAction()`  [EXTRACTED]
  modules/administre/email/shared/components/refrescar-cache-button.tsx → app/[locale]/(protected)/administre/email/actions.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Domain layer pattern (types/repository/queries/actions)** — server_readme_types_layer, server_readme_repository_layer, server_readme_queries_layer, server_readme_actions_layer [EXTRACTED 1.00]
- **HTTP clients routed through notificacion** — readme_smsadminfetch, readme_emailadminfetch, readme_notificacionfetch, readme_smsgatewayfetch, readme_emailgatewayfetch [EXTRACTED 1.00]
- **Default create-next-app scaffold public assets** — public_file_icon, public_globe_icon, public_next_logo, public_vercel_logo, public_window_icon [INFERRED 0.85]

## Communities (122 total, 48 thin omitted)

### Community 0 - "Audiences Contacts & Lists"
Cohesion: 0.07
Nodes (63): actualizarContactoServerAction(), actualizarListaServerAction(), agregarAListaServerAction(), buscarContactosServerAction(), crearContactoServerAction(), crearListaServerAction(), eliminarContactoServerAction(), eliminarListaServerAction() (+55 more)

### Community 1 - "Email Image Library"
Cohesion: 0.08
Nodes (54): actualizarImagenServerAction(), buscarImagenesServerAction(), carpetasImagenesServerAction(), eliminarImagenServerAction(), estadoImagenServerAction(), etiquetasImagenesServerAction(), moverImagenesServerAction(), subirImagenServerAction() (+46 more)

### Community 2 - "SMS Routes Admin"
Cohesion: 0.09
Nodes (45): cambiarCodigoRutaServerAction(), cambiarEstadoRutaServerAction(), crearRutaServerAction(), eliminarRutaServerAction(), obtenerRutaEfectivaServerAction(), reemplazarPasosServerAction(), Props, RegisterRuta() (+37 more)

### Community 3 - "Email Campaigns"
Cohesion: 0.11
Nodes (42): actualizarCampanaServerAction(), cancelarCampanaServerAction(), crearCampanaServerAction(), desprogramarCampanaServerAction(), eliminarCampanaServerAction(), programarCampanaServerAction(), progresoCampanaServerAction(), pruebaCampanaServerAction() (+34 more)

### Community 4 - "Shared UI Data Tables"
Cohesion: 0.19
Nodes (25): DataTable(), DataTableProps, EmptyState(), EmptyStateProps, MOTIVOS, Credenciales(), CuentaEmailManager(), Campo (+17 more)

### Community 5 - "Email Accounts UI"
Cohesion: 0.09
Nodes (25): Props, RegisterCuenta(), toPayload(), UpdateCuenta(), PARAMETROS_SUGERIDOS, FormCuenta(), Props, CuentaFormValues (+17 more)

### Community 6 - "Email Design Blocks Model"
Cohesion: 0.10
Nodes (39): validar(), AJUSTES_DEFECTO, Base, BloqueBoton, BloqueColumnas, BloqueDivisor, BloqueEncabezado, BloqueEspaciador (+31 more)

### Community 7 - "Global Error & Public Layout"
Cohesion: 0.13
Nodes (17): ErrorStateProps, PROVEEDORES_ENVIO, VariablePreview, PASO_DEFAULT, FormPasos(), FormPasosProps, FormRuta(), opcionesCuenta() (+9 more)

### Community 8 - "Email Send Composer"
Cohesion: 0.11
Nodes (33): Adjuntos(), Props, ResultadoCorreo(), TITULOS, ResultadoLoteCorreo(), VistaHtml(), EJEMPLO_CSV_CORREO, EMAIL (+25 more)

### Community 9 - "SMS Accounts Admin"
Cohesion: 0.15
Nodes (27): actualizarCuentaServerAction(), cambiarEstadoCuentaServerAction(), crearCuentaServerAction(), Credenciales(), CuentaManager(), parametros(), Props, RegisterCuenta() (+19 more)

### Community 10 - "Auth Session & Navbar"
Cohesion: 0.09
Nodes (22): OIDC_PROVIDER_ID, SESSION_COOKIE, signIn, signOut, ContextoMenu(), iniciales(), isActive(), NavGroup() (+14 more)

### Community 11 - "SMS Account Models"
Cohesion: 0.09
Nodes (27): CUENTA_FORM_DEFAULT, ICuentaForm, IEstadoPayload, SIN_CACHE, SMS_ADMIN, getCuentaById, cuentaRepository, IActualizarCuenta (+19 more)

### Community 12 - "SMS Admin Pages"
Cohesion: 0.14
Nodes (25): CuentasPage(), metadata, AdministreSmsPage(), metadata, EditarPlantillaPage(), metadata, metadata, NuevaPlantillaPage() (+17 more)

### Community 13 - "Architecture Docs (READMEs)"
Cohesion: 0.08
Nodes (31): Administracion Email (/administre/email), Administracion SMS (/administre/sms), apps/draco (reference app), astra-notify Frontend, email_gateway service, emailAdminFetch, emailGatewayFetch, shared/navegacion.ts (single menu) (+23 more)

### Community 14 - "Email Admin Pages"
Cohesion: 0.15
Nodes (25): metadata, NuevaCampanaPage(), CuentasEmailPage(), metadata, EnviosEmailPage(), AdministreEmailPage(), metadata, metadata (+17 more)

### Community 15 - "SMS Notification Sending"
Cohesion: 0.13
Nodes (29): consultarSmsLoteServerAction(), consultarSmsServerAction(), enviarSmsLoteServerAction(), enviarSmsServerAction(), VariableCampo, csv(), ResultadoLoteSms(), fecha() (+21 more)

### Community 16 - "Email Brand Components"
Cohesion: 0.13
Nodes (26): actualizarComponenteEmailServerAction(), archivarComponenteEmailServerAction(), crearComponenteEmailServerAction(), guardarMarcaEmailServerAction(), listarComponentesEmailServerAction(), MarcaEmailPage(), metadata, Color() (+18 more)

### Community 17 - "SMS Providers Admin"
Cohesion: 0.14
Nodes (22): actualizarProveedorServerAction(), cambiarEstadoProveedorServerAction(), crearProveedorServerAction(), Props, RegisterProveedor(), toPayload(), UpdateProveedor(), Props (+14 more)

### Community 18 - "Protected Layout & Audiences"
Cohesion: 0.11
Nodes (19): NotFound(), AudienciasPage(), ProtectedLayout(), ICONOS, metadata, NotificacionesPage(), Footer(), SECTIONS (+11 more)

### Community 19 - "Email Deliveries Admin"
Cohesion: 0.13
Nodes (28): cancelarEnvioEmailServerAction(), enviarPruebaEmailServerAction(), obtenerDetalleEnvioEmailServerAction(), obtenerEstadisticasEmailServerAction(), obtenerLoteEmailServerAction(), reintentarEnvioEmailServerAction(), CLASE_TONO, DetalleEnvio() (+20 more)

### Community 20 - "SMS Message Types"
Cohesion: 0.17
Nodes (20): actualizarTipoMensajeServerAction(), cambiarEstadoTipoMensajeServerAction(), crearTipoMensajeServerAction(), eliminarTipoMensajeServerAction(), metadata, RegisterTipoMensaje(), toPayload(), UpdateTipoMensaje() (+12 more)

### Community 21 - "SMS Templates Form"
Cohesion: 0.13
Nodes (23): actualizarPlantillaServerAction(), crearPlantillaServerAction(), RegisterPlantilla(), toPayload(), UpdatePlantilla(), VACIA, TIPOS_DATO, VARIABLE_DEFAULT (+15 more)

### Community 22 - "Send History & Queue"
Cohesion: 0.13
Nodes (25): CanalHistorial, ESTADOS_SMS, dormir(), esperar(), ESTADOS_FINALES, IEnvioCola, IEnvioColaAceptado, ILoteCola (+17 more)

### Community 23 - "Shared Notification Fields"
Cohesion: 0.14
Nodes (25): AvisoError(), Bloque(), OpcionRadio(), aplicarVariables(), CamposVariables(), Props, soloConValor(), tipoInput() (+17 more)

### Community 24 - "Runtime Dependencies"
Cohesion: 0.07
Nodes (30): dependencies, @hookform/resolvers@^4.0.0, next@^15.2.1, next-auth@^5.0.0-beta.25, postcss@^8.5.6, @radix-ui/react-collapsible@1.1.2, @radix-ui/react-menubar@1.1.4, @radix-ui/react-slider@1.2.2 (+22 more)

### Community 25 - "Email Accounts Actions"
Cohesion: 0.15
Nodes (19): actualizarCuentaEmailServerAction(), cambiarEstadoCuentaEmailServerAction(), crearCuentaEmailServerAction(), probarCuentaEmailServerAction(), AYUDA_PARAMETROS, CUENTA_FORM_DEFAULT, ICuentaForm, ModoAuthGmail (+11 more)

### Community 26 - "Email Notification Sending"
Cohesion: 0.15
Nodes (23): enviarEmailLoteServerAction(), enviarEmailServerAction(), obtenerPlantillaCorreoServerAction(), previsualizarPlantillaCorreoServerAction(), EstadoEnvio, obtenerPlantillaEmailAction(), enviarEmailAction(), enviarEmailLoteAction() (+15 more)

### Community 27 - "Template Versions & Approval"
Cohesion: 0.15
Nodes (23): AprobacionBadge(), ESTADOS_APROBACION, VersionResumen(), CompararVersiones(), Diff(), DiffDatos(), useVersion(), Vista (+15 more)

### Community 28 - "Email Routes Admin"
Cohesion: 0.15
Nodes (19): cambiarCodigoRutaEmailServerAction(), cambiarEstadoRutaEmailServerAction(), crearRutaEmailServerAction(), obtenerRutaEfectivaEmailServerAction(), reemplazarPasosEmailServerAction(), cambiarCodigoRutaEmailAction(), cambiarEstadoRutaEmailAction(), crearRutaEmailAction() (+11 more)

### Community 29 - "Editor Gallery & HTML Gen"
Cohesion: 0.16
Nodes (24): GaleriaInicio(), Miniatura(), ANCHOS_DISTRIBUCION, GALERIA, attr(), celda(), color(), columnas() (+16 more)

### Community 30 - "Radix UI Dependencies"
Cohesion: 0.08
Nodes (24): @radix-ui/react-alert-dialog@1.1.4, @radix-ui/react-aspect-ratio@1.1.1, @radix-ui/react-dialog@1.1.4, @radix-ui/react-progress@1.1.1, @radix-ui/react-toggle@1.1.1, react-dom@^19.2.4, @reduxjs/toolkit@^2.2.7, sileo@^0.1.5 (+16 more)

### Community 31 - "Email Templates Actions"
Cohesion: 0.12
Nodes (23): actualizarPlantillaEmailServerAction(), cambiarEstadoPlantillaEmailServerAction(), comentarPlantillaEmailServerAction(), crearPlantillaEmailServerAction(), flujoPlantillaEmailServerAction(), historialPlantillaEmailServerAction(), previsualizarPlantillaEmailServerAction(), restaurarVersionPlantillaEmailServerAction() (+15 more)

### Community 32 - "Email Routes & Provider Forms"
Cohesion: 0.13
Nodes (19): Props, Props, RegisterRuta(), toPasos(), UpdatePasos(), Props, RutaEfectiva(), Props (+11 more)

### Community 33 - "Email Delivery Models"
Cohesion: 0.18
Nodes (17): ESTADOS_ENTREGA, ESTADOS_ENVIO, GRUPOS_ENTREGA, EMAIL_ENVIOS, getLoteEmail, envioEmailRepository, EstadoEntrega, IDireccion (+9 more)

### Community 34 - "Section Layouts"
Cohesion: 0.15
Nodes (14): AudienciasLayout(), AdministreSmsLayout(), HistorialLayout(), NotificacionesLayout(), SectionShell(), SectionShellProps, AudienciasNav(), SECCIONES (+6 more)

### Community 35 - "Email Providers Admin"
Cohesion: 0.18
Nodes (17): actualizarProveedorEmailServerAction(), cambiarEstadoProveedorEmailServerAction(), crearProveedorEmailServerAction(), Props, RegisterProveedor(), toPayload(), UpdateProveedor(), BASE_URL_SUGERIDA (+9 more)

### Community 36 - "Email Template Variables"
Cohesion: 0.21
Nodes (19): Props, CampoPlantilla, TIPOS_DATO, VARIABLE_DEFAULT, plantillaEmailRepository, AccionFlujo, IActualizarPlantilla, ICrearPlantilla (+11 more)

### Community 37 - "Visual Email Editor"
Cohesion: 0.23
Nodes (21): DialogoGuardarComponente(), bloqueDeImagen(), BotonBarra(), EditorVisual(), ICONOS, Pestana, PESTANAS, Riel() (+13 more)

### Community 38 - "Editor Canvas"
Cohesion: 0.15
Nodes (19): HtmlAislado(), Acciones, BarraBloque(), BloqueEnLienzo(), ContenidoSimple(), Lienzo(), ListaBloques(), MIME_MOVER (+11 more)

### Community 39 - "Auth.js OIDC Config"
Cohesion: 0.13
Nodes (17): AccessControlLoginResponse, AUTH_CONFIGURADO, ClaimsContexto, claimsDe(), conTokensDeContexto(), globalRenovaciones, handlers, ISSUER (+9 more)

### Community 40 - "Template Edit & Versions Pages"
Cohesion: 0.16
Nodes (11): EditarPlantillaEmailPage(), metadata, metadata, VersionesPlantillaEmailPage(), metadata, NuevaPlantillaEmailPage(), getMarcaEmailSegura, getHistorialPlantillaEmail (+3 more)

### Community 41 - "Dev Dependencies"
Cohesion: 0.10
Nodes (21): devDependencies, eslint@^9.22.0, @repo/eslint-config@workspace:*, @repo/prettier@workspace:*, @repo/typescript-config@workspace:*, tw-animate-css@1.3.3, @types/lodash@^4.17.15, @types/node@^22.13.9 (+13 more)

### Community 42 - "SMS Template Preview"
Cohesion: 0.24
Nodes (15): cambiarEstadoPlantillaServerAction(), previsualizarPlantillaServerAction(), actualizarPlantillaAction(), cambiarEstadoPlantillaAction(), crearPlantillaAction(), previsualizarPlantillaAction(), plantillaRepository, IActualizarPlantilla (+7 more)

### Community 43 - "Editor Field Controls"
Cohesion: 0.25
Nodes (18): Campo(), CampoAlineacion(), CampoArea(), CampoColor(), CampoInterruptor(), CampoNumero(), CampoSelect(), CampoTexto() (+10 more)

### Community 44 - "Cache Refresh Actions"
Cohesion: 0.25
Nodes (8): refrescarCacheEmailServerAction(), refrescarCacheRutasServerAction(), refrescarCacheEmailAction(), refrescarCacheRutasAction(), crearRutaAction(), reemplazarPasosAction(), handleError(), ActionResult

### Community 45 - "Email Template Form"
Cohesion: 0.24
Nodes (15): desdePlantilla(), PlantillaEmailEditorPage(), RegisterPlantilla(), toPayload(), UpdatePlantilla(), VACIA, Aviso(), FormPlantilla() (+7 more)

### Community 46 - "Email Quality Analyzer"
Cohesion: 0.18
Nodes (18): analizarCalidad(), CategoriaCalidad, colorDe(), contraste(), corto(), estilo(), fondoDe(), ItemCalidad (+10 more)

### Community 47 - "Server Fetch Clients"
Cohesion: 0.18
Nodes (17): buildUrl(), CanalAdmin, clienteNotificacion(), conBarra(), extractErrorMessage(), forwardedHeaders(), getAuthHeaders(), handleResponse() (+9 more)

### Community 48 - "Campaign & Template Stats Pages"
Cohesion: 0.22
Nodes (13): CampanaPage(), metadata, EstadisticasPlantillaEmailPage(), metadata, Params, metadata, PlantillasEmailPage(), SeguimientoPlantilla() (+5 more)

### Community 49 - "Login Page"
Cohesion: 0.20
Nodes (12): LoginPage(), OIDC_HABILITADO, AuthShell(), AvisoSesionVencida(), Marca(), PUNTOS, BotonContinuar(), Login() (+4 more)

### Community 50 - "Editor Component Library"
Cohesion: 0.20
Nodes (17): bloquesDeComponente(), Buscador(), CATEGORIAS_COMPONENTE, Chips(), Miniatura(), normalizar(), PanelGuardados(), PanelSecciones() (+9 more)

### Community 51 - "Unsubscribe (Bajas) Flow"
Cohesion: 0.21
Nodes (10): confirmarBajaAction(), FormularioBaja(), MOTIVOS, BajaPage(), dynamic, metadata, RFC-8058, bajasRepository (+2 more)

### Community 52 - "Email Delivery History Pages"
Cohesion: 0.26
Nodes (14): metadata, Params, HistorialCorreoPage(), metadata, Params, Props, Props, buscarEnviosEmail (+6 more)

### Community 53 - "Tracking Time Series Chart"
Cohesion: 0.22
Nodes (15): Clave, completarDias(), fechaCorta(), fmt(), GraficaSerie(), M, marcasY(), SERIES (+7 more)

### Community 54 - "Email Message Types"
Cohesion: 0.26
Nodes (10): actualizarTipoMensajeEmailServerAction(), cambiarEstadoTipoMensajeEmailServerAction(), crearTipoMensajeEmailServerAction(), PRIORIDADES, actualizarTipoMensajeEmailAction(), cambiarEstadoTipoMensajeEmailAction(), crearTipoMensajeEmailAction(), tipoMensajeEmailRepository (+2 more)

### Community 55 - "SMS Services Admin"
Cohesion: 0.27
Nodes (9): reemplazarServiciosServerAction(), metadata, ServiciosPage(), Props, ServiciosManager(), reemplazarServiciosAction(), getServiciosProveedor, IReemplazarServicios (+1 more)

### Community 56 - "SMS Send History"
Cohesion: 0.23
Nodes (11): obtenerEnvioSmsServerAction(), HistorialSmsPage(), metadata, EstadoEnvioBadge(), DetalleSms(), fechaSms(), HistorialSmsScene(), ErrorCarga() (+3 more)

### Community 57 - "TypeScript Config"
Cohesion: 0.13
Nodes (14): @repo/typescript-config/nextjs.json, compilerOptions, baseUrl, paths, plugins, exclude, extends, include (+6 more)

### Community 58 - "Server Entry & Cache Tags"
Cohesion: 0.22
Nodes (10): authTags, smsAdminTags, env, serverFetch, ApiResponse, CacheTag, ListParams, PaginatedResponse (+2 more)

### Community 59 - "Language Redux Slice"
Cohesion: 0.16
Nodes (10): ILanguageState, languageSlice, initialState, APP, CART, FAVORITE, FILTER, LANGUAGE (+2 more)

### Community 60 - "Root Layout & Next Config"
Cohesion: 0.15
Nodes (9): geistMono, geistSans, metadata, Props, viewport, nextConfig, withNextIntl, next-intl@^3.26.3 (+1 more)

### Community 61 - "Email Admin Nav & Badges"
Cohesion: 0.27
Nodes (8): AdministreEmailLayout(), EmailAdminNav(), ENTREGA, ESTADO, Variante, RefrescarCacheButton(), CENTRAL, EMAIL_ADMIN_SECCIONES

### Community 62 - "Template Quality Panel"
Cohesion: 0.18
Nodes (10): ENLACE, ICONO, PanelCalidad(), CAMPOS_PASO, ETIQUETA, Modo, Paso, PASOS (+2 more)

### Community 63 - "Email Admin Constants"
Cohesion: 0.31
Nodes (8): server-only, cod(), EMAIL_ADMIN, IEstadoPayload, SIN_CACHE, proveedorEmailRepository, IActualizarProveedor, ICrearProveedor

### Community 64 - "Email Services Admin"
Cohesion: 0.35
Nodes (6): reemplazarServiciosEmailServerAction(), reemplazarServiciosEmailAction(), IServiciosApi, servicioEmailRepository, IReemplazarServicios, emailAdminFetch

### Community 65 - "Home Menu"
Cohesion: 0.27
Nodes (7): HomePage(), auth, MenuInicio(), MODULOS, normalizar(), getCurrentUser(), ICurrentUser

### Community 66 - "Brand Design Settings"
Cohesion: 0.20
Nodes (10): Props, AjustesDiseno, Diseno, REDES, RedSocial, contactoDeMarca(), MARCA_EDITOR_DEFECTO, MarcaEditor (+2 more)

### Community 67 - "SMS History Filters"
Cohesion: 0.35
Nodes (7): EnviosVacio(), FiltrosSms(), Props, fechaLocal, FiltroSms, filtroSmsSchema, texto

### Community 68 - "NextAuth Session Provider"
Cohesion: 0.22
Nodes (6): next-auth, next-auth, next-auth/jwt, JWT, Session, User

### Community 69 - "Locale Layout & React Query"
Cohesion: 0.39
Nodes (6): LocaleLayout(), getQueryClient(), makeQueryClient(), QueryProvider(), @tanstack/react-query@^5.90.21, @tanstack/react-query

### Community 70 - "Env Check Instrumentation"
Cohesion: 0.47
Nodes (4): register(), definida(), OBSOLETAS, verificarEntorno()

### Community 71 - "Email Summary Dashboard"
Cohesion: 0.53
Nodes (4): CONTEOS, ResumenEmail, ResumenEmailScene(), ver()

### Community 72 - "NPM Scripts"
Cohesion: 0.33
Nodes (6): scripts, build, check-types, dev, lint, start

### Community 73 - "Redux Root Reducer"
Cohesion: 0.50
Nodes (3): redux@^5.0.1, redux, rootReducers

## Ambiguous Edges - Review These
- `Send queue (envios, 202 + polling)` → `SMS send endpoints (/v1/sms/send, batch, envios)`  [AMBIGUOUS]
  server/domains/notificaciones/README.md · relation: conceptually_related_to

## Knowledge Gaps
- **15 isolated node(s):** `RFC-8058`, `RFC-4180`, `@repo/typescript-config/nextjs.json`, `{ GET, POST }`, `access_control (OIDC provider)` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 309 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **48 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Global Error & Public Layout` to `Audiences Contacts & Lists`, `Email Image Library`, `SMS Routes Admin`, `Email Campaigns`, `Shared UI Data Tables`, `Email Accounts UI`, `Email Send Composer`, `SMS Accounts Admin`, `Auth Session & Navbar`, `SMS Account Models`, `SMS Admin Pages`, `SMS Notification Sending`, `Email Brand Components`, `SMS Providers Admin`, `Protected Layout & Audiences`, `Email Deliveries Admin`, `SMS Message Types`, `SMS Templates Form`, `Send History & Queue`, `Shared Notification Fields`, `Runtime Dependencies`, `Email Accounts Actions`, `Template Versions & Approval`, `Email Routes Admin`, `Editor Gallery & HTML Gen`, `Radix UI Dependencies`, `Email Routes & Provider Forms`, `Email Delivery Models`, `Section Layouts`, `Visual Email Editor`, `Editor Canvas`, `Template Edit & Versions Pages`, `Editor Field Controls`, `Login Page`, `Editor Component Library`, `Unsubscribe (Bajas) Flow`, `Tracking Time Series Chart`, `Email Message Types`, `SMS Services Admin`, `SMS Send History`, `Root Layout & Next Config`, `Email Admin Nav & Badges`, `Template Quality Panel`, `Email Admin Constants`, `Home Menu`, `SMS History Filters`, `Locale Layout & React Query`?**
  _High betweenness centrality (0.214) - this node is a cross-community bridge._
- **What connects `RFC-8058`, `RFC-4180`, `@repo/typescript-config/nextjs.json` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Audiences Contacts & Lists` be split into smaller, more focused modules?**
  _Cohesion score 0.07432651736449204 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Email Admin Pages` to `Audiences Contacts & Lists`, `Email Image Library`, `SMS Routes Admin`, `Email Campaigns`, `Shared UI Data Tables`, `Email Accounts UI`, `Global Error & Public Layout`, `SMS Accounts Admin`, `Auth Session & Navbar`, `SMS Admin Pages`, `Email Brand Components`, `SMS Providers Admin`, `Protected Layout & Audiences`, `Email Deliveries Admin`, `SMS Message Types`, `Runtime Dependencies`, `Radix UI Dependencies`, `Email Routes & Provider Forms`, `Email Providers Admin`, `Auth.js OIDC Config`, `Template Edit & Versions Pages`, `Server Fetch Clients`, `Campaign & Template Stats Pages`, `Login Page`, `Unsubscribe (Bajas) Flow`, `Email Delivery History Pages`, `SMS Services Admin`, `SMS Send History`, `Root Layout & Next Config`, `Home Menu`, `SMS History Filters`, `Locale Layout & React Query`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `Email Image Library` be split into smaller, more focused modules?**
  _Cohesion score 0.08035714285714286 - nodes in this community are weakly interconnected._
- **Why does `react-icons` connect `Shared UI Data Tables` to `Audiences Contacts & Lists`, `Email Image Library`, `SMS Routes Admin`, `Email Campaigns`, `Global Error & Public Layout`, `Email Send Composer`, `SMS Accounts Admin`, `Auth Session & Navbar`, `SMS Notification Sending`, `Protected Layout & Audiences`, `Email Deliveries Admin`, `SMS Message Types`, `SMS Templates Form`, `Shared Notification Fields`, `Runtime Dependencies`, `Template Versions & Approval`, `Editor Gallery & HTML Gen`, `Radix UI Dependencies`, `Visual Email Editor`, `Editor Canvas`, `Editor Field Controls`, `Email Template Form`, `Login Page`, `Editor Component Library`, `Email Delivery History Pages`, `Tracking Time Series Chart`, `SMS Services Admin`, `Template Quality Panel`, `Home Menu`, `SMS History Filters`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Send queue (envios, 202 + polling)` and `SMS send endpoints (/v1/sms/send, batch, envios)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._