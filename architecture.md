# Laraya Express — Arquitectura

## Producto

Aplicación móvil de reserva de pasajes para Laraya Express. El pasajero busca una ruta, elige
horario y asiento, completa sus datos, revisa el resumen y confirma; recibe un boleto digital con
código QR. La app incluye Mis viajes, Perfil y un panel administrativo con métricas operativas y
gestión de flota. Es una experiencia de demostración: los pagos son simulados y la disponibilidad
proviene de datos semilla + reservas locales.

## Stack y estructura

- **Expo SDK 58 / React Native 0.88 / TypeScript / Expo Router** (starter fijo de Manus Mobile).
- **Estilos:** StyleSheet con tokens de marca en `constants/brand.ts`; NativeWind queda disponible
  para utilidades, pero las pantallas nuevas usan estilos explícitos para control tipográfico.
- **Estado:** `context/booking-context.tsx` (React Context) para el flujo de reserva, reservas y
  flota; persistencia local con AsyncStorage (`laraya.state.v1`). Datos semilla en `data/seed.ts`.
- **Servidor/DB:** el starter incluye Express + Drizzle; esta demo no requiere escrituras de
  servidor. No hay autenticación real: el usuario demo es Juan Pérez García.
- **QR:** `react-native-qrcode-svg` sobre `react-native-svg`; el código QR también se
  incrusta como SVG en los boletos HTML/PDF descargables con `qrcode`.
- **Gráficos:** SVG propio (línea de ventas y dona de ocupación) con `react-native-svg`.
- **Fuentes:** Montserrat (títulos) e Inter (texto) vía `@expo-google-fonts/*`.
- **Imágenes:** fotografía generada y almacenada en `assets/` (hero, rutas, pasajera).

```
app/
  _layout.tsx                 Stack raíz + fuentes + BookingProvider
  (tabs)/_layout.tsx          Tab bar: Inicio · Viajes · Perfil
  (tabs)/index.tsx            Inicio (hero, buscador, rutas, próximo viaje)
  (tabs)/trips.tsx            Mis viajes
  (tabs)/profile.tsx          Perfil + acceso al panel administrativo
  booking/select.tsx          Paso 2 · Selección de horario
  booking/seats.tsx           Paso 3 · Mapa de asientos
  booking/passenger.tsx       Paso 4 · Datos del pasajero
  booking/summary.tsx         Paso 5 · Resumen y pago
  booking/confirmation.tsx    Confirmación + boleto QR
  booking/ticket/[id].tsx     Detalle de un boleto guardado
  admin/index.tsx             Panel administrativo
  admin/fleet.tsx             Gestión de flota
components/
  brand/logo.tsx              Marca (emblema + wordmark)
  ui/                         Button, Card, Chip, Field, StepProgress, Sheet, EmptyState
  booking/                    TripCard, SeatMap, BookingHeader, TicketCard
  home/                       SearchCard, RouteCard, UpcomingTripCard
  admin/                      MetricCard, SalesChart, OccupancyDonut, VehicleModal
context/booking-context.tsx
data/seed.ts                  Ciudades, rutas, viajes, flota, actividad
lib/booking/                  Lógica pura: fechas, precios, validación, códigos, asientos
lib/storage.ts                Persistencia AsyncStorage
types/booking.ts
```

## Navegación

1. Inicio → Buscar → `/booking/select` (origen, destino, fecha, pasajeros por params).
2. Horario → `/booking/seats` (viaje por params) → asientos.
3. Asientos → `/booking/passenger` → formulario validado.
4. Datos → `/booking/summary` → método de pago → crear reserva.
5. Resumen → `/booking/confirmation` (reserva recién creada) o `/booking/ticket/[id]`.
6. Perfil → `/admin` → `/admin/fleet`.

Los pasos muestran un indicador Buscar · Seleccionar · Pagar · Confirmar. Las pantallas del flujo
son stack (sin tab bar) con barra inferior fija para la acción principal.

## Modelo de datos

```ts
City { id, name, state }
Trip { id, origin, destination, date, departure, arrival, durationMin, service, price, seatsAvailable, recommended }
Passenger { fullName, documentId, phone, email }
Reservation { id, code, trip, seats[], passenger, paymentMethod, total, createdAt, status }
Vehicle { id, plate, model, capacity, status }
```

Precios: `subtotal = precioViaje × asientos`, `impuestos = 0`, `total = subtotal`. Código de
reserva `LRX-YYYYMMDD-NNN`, secuencial por día. La ocupación de asientos combina un patrón
determinista por viaje y las reservas existentes para ese viaje/fecha/hora.

## Diseño

- **Design Movement:** *Premium transit minimalism* — precisión suiza de señalética de terminal
  combinada con la energía de una librea automotriz.
- **Core Principles:** 1) Lienzos azul marino profundos que enmarcan fotografía de autobús;
  2) el naranja es acción, nunca decoración; 3) tarjetas blancas flotantes con radio generoso y
  sombras suaves; 4) jerarquía de datos tipo tablero (hora, ruta, precio) legible de un vistazo.
- **Color Philosophy:** Azul marino `#071A33` transmite confianza, noche en carretera y
  puntualidad; naranja `#F58220` es el color de marca y de cada decisión (buscar, continuar,
  confirmar); blanco y gris azulado mantienen el aire limpio de una terminal moderna.
- **Layout Paradigm:** Hero fotográfico a sangre completa con tarjeta de búsqueda que invade el
  borde inferior; debajo, carruseles horizontales y bloques apilados de ancho completo. En el
  flujo, columna única con cabecera de progreso y CTA fijo al pie.
- **Signature Elements:** 1) El emblema de swoosh naranja y el wordmark LARAYA EXPRESS; 2) la
  franja diagonal naranja que corta los encabezados navy; 3) indicadores de paso numerados y
  píldoras de servicio (Ejecutivo/Premium).
- **Interaction Philosophy:** Todo se siente como comprar un boleto en taquilla: un toque para
  elegir, confirmación visual inmediata, sin menús escondidos. Los estados seleccionados se
  pintan de naranja con borde y check.
- **Animation:** Apariciones suaves (fade + translate 12px) en secciones, presión con escala 0.97
  y opacidad, transición de 200–280 ms; el check de confirmación aparece con un pop elástico.
- **Typography System:** Montserrat 800/700 para titulares (tracking negativo), Montserrat 600
  para botones y precios; Inter 400/500/600 para cuerpo, etiquetas y metadatos. Etiquetas en
  mayúsculas 10–11 px con tracking 0.8–1.2.
- **Brand Essence:** "El pasaje de autobús premium de Venezuela, reservado en menos de dos
  minutos." Adjetivos: confiable, ágil, cercana.
- **Brand Voice:** Directa y optimista, habla de destinos y tiempo. Ejemplos: "Viaja sin
  complicaciones." / "Tu asiento te está esperando."
- **Wordmark & Logo:** Emblema de swoosh naranja (doble cinta de velocidad que insinúa una L) y
  wordmark "LARAYA" en Montserrat ExtraBold con "EXPRESS" espaciado debajo.
- **Signature Brand Color:** Naranja Laraya `#F58220`.

## Responsive y accesibilidad

- Diseño portrait, una mano; CTA al alcance del pulgar.
- En web el lienzo de la app se centra con ancho máximo 560 px sobre fondo navy.
- Contraste AA: texto navy sobre blanco, blanco sobre navy, texto navy sobre naranja solo en
  tamaños ≥ 14 px semibold; estados con texto además de color.
- Objetivos táctiles ≥ 44 px.

## Validación

- `pnpm check` (TypeScript) y `pnpm test` (Vitest) para lógica de precios, validación, códigos y
  asientos. Export web de Expo para verificar el bundle. La verificación visual final se hace
  sobre la app en ejecución.
