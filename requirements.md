# Laraya Express — Requisitos

Aplicación móvil de reserva de pasajes de autobús que recrea la experiencia digital de viajes de
Laraya Express. Idioma: español (Venezuela). Moneda: USD. Usuario demo: Juan Pérez García.

## 1. Inicio y búsqueda

- Hero con fotografía de autobús, logo, saludo y titular "Viaja sin complicaciones."
- Buscador con origen, destino, fecha y pasajeros; selector de ciudades y fechas en hoja inferior;
  botón "Buscar" naranja.
- Valores iniciales del demo: Maracaibo → Maicao, 20/12/2026, 1 pasajero.
- Rutas populares en carrusel (Maracaibo→Maicao, Caracas→Maracaibo, Valencia→Maracaibo,
  Barquisimeto→Caracas) con foto, precio "Desde" y acceso a la búsqueda.
- Si existen reservas, bloque "Tu próximo viaje" con acceso al boleto.

## 2. Selección de viaje

- Cabecera con indicador de 4 pasos: Buscar (completado), Seleccionar (activo), Pagar, Confirmar.
- Resumen de ruta y fecha; tres horarios: 06:00 Ejecutivo, 08:00 Premium (recomendado) y 14:00
  Ejecutivo, con llegada, duración, asientos disponibles y precio.
- Tarjeta recomendada resaltada en naranja; selección con botón "Seleccionar"/"Seleccionado".

## 3. Selección de asiento

- Autobús de dos pisos: Piso Superior (01–20) y Piso Inferior (21–40), distribución 2+2 con
  pasillo.
- Estados: disponible, seleccionado (naranja), ocupado (gris, no seleccionable). Leyenda visible.
- Se pueden elegir tantos asientos como pasajeros; el panel muestra "Tu asiento N° 06" y el botón
  Continuar se habilita al completar la selección.
- Acción secundaria "Volver a horarios".

## 4. Datos del pasajero

- Formulario: nombre completo, documento de identidad, teléfono/WhatsApp y correo electrónico.
- Validación en línea con mensajes claros; no permite continuar con datos inválidos.
- Banner con fotografía de pasajera y texto "Completa la información para tu reserva".
- Navegación Volver / Continuar.

## 5. Resumen y pago

- Tarjeta de viaje: ruta, fecha, hora, asiento(s) y piso; datos del pasajero.
- Desglose: subtotal, impuestos ($0.00) y total destacado en naranja.
- Métodos de pago simulados: tarjeta de crédito, pago móvil y transferencia (selección única).
- Botón "Confirmar Reserva"; crea una reserva con código único y la guarda localmente.

## 6. Confirmación y boleto

- Fondo navy, check verde, "¡Reserva Confirmada!" y mensaje de envío a correo/WhatsApp.
- Boleto blanco con logo, código LRX-YYYYMMDD-NNN, QR, pasajero, ruta, horas y asiento.
- "Descargar Boleto" y "Compartir por WhatsApp"; acción para volver al inicio.

## 7. Mis viajes

- Próximo viaje destacado en tarjeta navy con fecha, hora, asiento y botón "Ver boleto".
- Historial con estado (Confirmada / Completada / Cancelada) y detalle de cada reserva.
- Estado vacío con llamada a buscar un viaje.
- Detalle de boleto con QR, datos y opción de descargar/compartir.

## 8. Perfil

- Datos personales (iniciales, nombre, correo, documento), opciones de cuenta, notificaciones,
  métodos de pago, ayuda 24/7 y acceso al "Panel administrativo".

## 9. Panel administrativo

- Métricas: ingresos del día $12,580 (+12%), reservas 245 (+8%), pasajeros 1,890 (+15%) y
  ocupación 92% (+5%).
- Gráfico de ventas por periodo (Ene–Jun) y dona de ocupación de flota (92%).
- Actividad reciente con hora y acceso rápido a gestión de flota.

## 10. Gestión de flota

- Pestañas Vehículos, Conductores y Mantenimiento.
- Vehículos con placa, modelo, capacidad y estado (En ruta, Disponible, En mantenimiento); edición.
- Acción "Registrar" con formulario validado; el vehículo nuevo se guarda y aparece en la lista.
- Conductores y mantenimiento con datos de contacto/fechas y estados.

## Persistencia y límites

- Reservas, vehículos y preferencias se guardan en el dispositivo (AsyncStorage) y sobreviven a
  recargas. No hay pasarela de pago real, autenticación real ni disponibilidad en vivo.
- El usuario puede crear reservas ilimitadas en el demo; los asientos ocupados por otras reservas
  del mismo viaje se reflejan en el mapa.
