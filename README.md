# 🧪 Pruebas unitarias y E2E · Rumbo Sur (agencia de viajes)

Actividad de la **semana 7** de Desarrollo Frontend II (PFY2202): calidad de código en la app de agencia de viajes con **pruebas unitarias** (Jest + React Testing Library + MSW), **pruebas end-to-end** (Cypress) y **linting** (ESLint).

## ✅ Resultados

| Herramienta | Resultado |
|---|---|
| **Jest + RTL** | 52 pruebas en 8 archivos, todas aprobadas |
| **Cobertura** | **99.15%** sentencias · 96.47% ramas · **100%** funciones · **99.51%** líneas (mínimo pedido: 60%) |
| **Cypress** | 6 pruebas E2E, todas aprobadas |
| **ESLint** | `npm run lint` sin errores ni advertencias |

## 🤖 Pruebas E2E con Cypress

Las pruebas están en `cypress/e2e/viajes.cy.js`. Cypress abre la app real en el navegador y hace lo mismo que haría un usuario. Los datos vienen de MSW, igual que cuando la app se usa normalmente: REST para los destinos y GraphQL para los vuelos y hoteles.

| # | Prueba | Flujo que cubre |
|---|---|---|
| 1 | Página de inicio | Título, menú y los 6 destinos de la API REST |
| 2 | Buscador | Búsqueda por país sin tilde ("peru"), por actividad ("tango") y sin resultados |
| 3 | Armar un viaje | Entrar a Cusco, ver vuelos y hoteles (GraphQL), elegir vuelo y hotel, total $869.930 y limpiar selección |
| 4 | Pasajeros y filtro | En Cancún, con 4 pasajeros el vuelo de 3 asientos se deshabilita y el filtro lo oculta |
| 5 | Menú y errores | Ir a "Cómo funciona" y simular el error 500 de REST y el error de GraphQL |
| 6 | Páginas que no existen | Destino inexistente (404 de la API) y ruta inexistente, con vuelta al inicio |

Configuración: `cypress.config.cjs` (`baseUrl: http://localhost:3000`).

### Cómo ejecutarlas (dos terminales, como en la guía)

```bash
# Terminal 1: levantar la app
npm run dev

# Terminal 2: correr las pruebas E2E
npm run cy:run     # sin ventanas, muestra la tabla de resultados
npm run cy:open    # con la interfaz de Cypress (E2E Testing → Chrome → viajes.cy.js)
```

## 🧹 Linting con ESLint

`eslint.config.js` revisa todo el proyecto con las reglas recomendadas de JavaScript, React Hooks y React Refresh. También define los globales de Jest (`test`, `expect`…) y de Cypress (`cy`, `describe`, `it`…) para sus archivos de pruebas.

```bash
npm run lint
```

Errores que el linter encontró y se corrigieron:

- **`no-unused-vars`** en `src/mocks/handlers.js`: una variable `destinoId` se declaraba y no se usaba.
- **`react-hooks/set-state-in-effect`** en `src/pages/Destino.jsx`: dos `useEffect` cambiaban el estado apenas se ejecutaban, lo que provoca renders de más. Se reemplazaron por:
  - una `key` que reinicia la página al cambiar de destino;
  - un cálculo en cada render que revisa si el vuelo y el hotel elegidos siguen siendo válidos.

## 🧪 Pruebas unitarias (Jest + React Testing Library + MSW)

```bash
npm test                  # ejecuta las pruebas
npm test -- --coverage    # pruebas + tabla de cobertura
```

- **MSW (`msw/node`)** responde con datos mock a **todas** las integraciones con el backend: `GET /api/destinos`, `GET /api/destinos/:id`, `GET /api/simular-error`, `query VuelosYHoteles` y `query SimularErrorGraphQL`. Con `server.use(...)` se simulan errores 404, 500, de red y de GraphQL.
- Jest exige al menos **60%** de cobertura en sentencias, funciones y líneas (`coverageThreshold` en `jest.config.cjs`).

| Archivo (`src/__tests__/`) | Qué prueba |
|---|---|
| `utils.test.js` | Formato de precios y fechas, cálculo de noches y búsqueda sin tildes |
| `api.test.js` | Servicio REST: datos del mock, caché, peticiones compartidas, errores 404, 500 y de red |
| `graphql.test.js` | Consulta GraphQL con Apollo y mensajes de error |
| `componentes.test.jsx` | Disponibilidad, EstadoVacio, OrigenDato, MensajeError y ResumenViaje |
| `Inicio.test.jsx` | Carga de destinos, buscador, estado vacío, error con reintento y navegación |
| `Destino.test.jsx` | Destino + vuelos y hoteles, selección, total, pasajeros, fechas, filtro, 404 y error GraphQL |
| `OtrasPaginas.test.jsx` | Cómo funciona (botones de error REST y GraphQL), página 404 y menú |
| `App.test.jsx` | Arranque de la app completa con router y Apollo |

---


🌐 **Sitio publicado:** https://vasifontesduoc.github.io/viajes-valeria-sifontes-pfy2202/

Aplicación en **React** para planificar viajes: el usuario elige un destino, revisa sus actividades populares y arma su viaje eligiendo un **vuelo** y un **hotel**, con el costo total estimado.

- Los **destinos** se obtienen desde una **API REST mock**.
- Los **vuelos y hoteles** de cada destino se obtienen desde una **API GraphQL mock** con **Apollo Client**.
- Ambas APIs se simulan con **MSW (Mock Service Worker)**.

## Funcionalidades

- **Destinos** (`/`): lista obtenida por REST con país, descripción y actividades populares, y buscador por ciudad, país o actividad (sin importar tildes).
- **Planificador** (`/destinos/:destinoId`):
  - Datos del destino por REST.
  - Vuelos (aerolínea, fechas, duración, escalas, precio y asientos) y hoteles (estrellas, zona, servicios, precio por noche, fechas y habitaciones) por GraphQL, en **una sola consulta**.
  - Selección de **pasajeros**, filtro **"solo opciones disponibles"** y selección de vuelo y hotel.
  - Los hoteles se bloquean si no tienen disponibilidad para las fechas del vuelo elegido o habitaciones suficientes.
  - **Resumen del viaje** con noches, habitaciones y **total estimado**.
- **Cómo funciona** (`/como-funciona`): comparación REST vs. GraphQL, la consulta usada, optimizaciones y botones para **probar errores** de cada API.
- **Estados de la interfaz:** esqueletos de carga, mensajes de error claros con *Reintentar* y estados vacíos (por ejemplo, San Pedro de Atacama no tiene vuelos).

## Tecnologías

- React + **Vite**
- **React Router** (`react-router`): layout con `Outlet`, ruta dinámica `/destinos/:destinoId`, `NavLink`, ruta 404 y lazy loading con `Suspense`.
- **MSW**: handlers REST (`http.get`) y GraphQL (`graphql.query`).
- **Apollo Client**: `ApolloProvider`, `useQuery`, `gql` e `InMemoryCache`.
- **Estado:** `useState` (selección de vuelo y hotel, pasajeros, filtros, búsqueda) y `useEffect` (carga de datos REST, limpiar la selección al cambiar de destino y quitar opciones que dejan de ser válidas).
- **Tailwind CSS** con tema propio y clases reutilizables con `@apply`. Diseño responsive.
- **GitHub Pages** con `gh-pages`.

## APIs simuladas

### REST

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/destinos` | Lista de destinos (país, descripción, actividades) |
| GET | `/api/destinos/:id` | Un destino · **404** si no existe |
| GET | `/api/simular-error` | Solo para pruebas: responde **500** |

### GraphQL (`POST /graphql`)

```graphql
query VuelosYHoteles($destinoId: ID!) {
  vuelos(destinoId: $destinoId) {
    id aerolinea codigo fechaIda fechaVuelta duracion escalas precio asientosDisponibles
  }
  hoteles(destinoId: $destinoId) {
    id nombre estrellas zona precioPorNoche disponibleDesde disponibleHasta habitacionesDisponibles servicios
  }
}
```

Si el destino no existe responde con `errors`. La query `SimularErrorGraphQL` siempre responde con un error, para probar su manejo.

## Optimización de consultas

- **REST:** caché en memoria (5 minutos), peticiones en curso compartidas (sin duplicados) y reutilización de la lista para el detalle de cada destino.
- **GraphQL:** caché de Apollo (`InMemoryCache`): volver a un destino ya visitado no consulta de nuevo. Una sola consulta trae vuelos y hoteles juntos.

## Estructura

```
src/
├── mocks/        → datos, handlers (REST + GraphQL) y browser (worker de MSW)
├── services/     → api.js: llamadas REST con caché y manejo de errores
├── graphql/      → cliente.js (Apollo Client) y consultas.js (queries gql)
├── hooks/        → useApi: carga de datos REST con useState y useEffect
├── components/   → TarjetaDestino, TarjetaVuelo, TarjetaHotel, ResumenViaje, Disponibilidad,
│                   OrigenDato, Cargando, TarjetasCargando, MensajeError, EstadoVacio, ProbadorErrores
├── layouts/      → Layout (header, menú, Outlet y footer)
├── pages/        → Inicio, Destino, ComoFunciona, NoEncontrado
├── routes/       → AppRoutes
└── utils/        → formato (precios, fechas, noches) y normalizar
```

## Rutas

| Ruta | Página |
|---|---|
| `/` | Destinos |
| `/destinos/:destinoId` | Planificador del viaje (vuelos y hoteles) |
| `/como-funciona` | Explicación de las APIs |
| `*` | Página no encontrada |

## Revisión de recorridos

| Recorrido | Resultado esperado |
|---|---|
| Abrir el inicio | Esqueletos de carga y luego los 6 destinos (REST) |
| Buscar `peru` o `tango` | Aparece Cusco o Buenos Aires |
| Entrar a Buenos Aires | Datos del destino y, tras la carga, 3 vuelos y 2 hoteles (GraphQL) |
| Elegir un vuelo y un hotel | El resumen muestra noches, habitaciones y total estimado |
| En Buenos Aires, elegir el vuelo de diciembre (Aerolíneas Argentinas) | *Casa San Telmo* se bloquea: "No disponible para las fechas de tu vuelo" |
| En Cancún, cambiar a 4 pasajeros | El vuelo de LATAM (3 asientos) se bloquea: "No alcanza para 4 pasajeros" |
| Marcar "solo opciones disponibles" | Se ocultan las opciones bloqueadas |
| Entrar a San Pedro de Atacama | "No hay vuelos disponibles" y sus hoteles |
| Volver a un destino ya visitado | Aparece al instante, sin nuevas peticiones en la consola |
| Abrir `/destinos/tokio` | Mensaje "Destino no encontrado" (404) con Reintentar |
| Cómo funciona → probar errores | Mensajes claros para el error 500 de REST y el error de GraphQL |
| Abrir una ruta inexistente | Página no encontrada |

## Pruebas en navegadores

| Navegador | Versión | Resultado |
|---|---|---|
| Google Chrome (macOS) | | ✅ / ❌ |
| Safari (macOS) | | ✅ / ❌ |
| Mozilla Firefox (macOS) | | ✅ / ❌ |
| Chrome en vista móvil (DevTools, iPhone 12 Pro) | | ✅ / ❌ |

En cada navegador se revisaron los recorridos de la tabla anterior, la consola sin errores (`[MSW] Mocking enabled.`) y el diseño responsive.

## Cómo ejecutarlo

```bash
npm install
npm run dev
```

Se abre en http://localhost:3000.

## Cómo publicarlo en GitHub Pages

```bash
npm run deploy
```
