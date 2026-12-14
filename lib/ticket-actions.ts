import { Linking, Platform, Share } from "react-native";
import QRCode from "qrcode";

import { formatLongDate, formatMoney, formatSeats } from "@/lib/booking/format";
import { getFloorForSeat } from "@/lib/booking/seats";
import type { Reservation } from "@/types/booking";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function buildTicketMessage(reservation: Reservation): string {
  const { trip, seats, passenger } = reservation;
  const floor = seats.length > 0 ? getFloorForSeat(seats[0]).label : "";
  return [
    "Laraya Express — Reserva confirmada",
    `Código: ${reservation.code}`,
    `${trip.origin} → ${trip.destination}`,
    `${formatLongDate(trip.date)} · ${trip.departure} - ${trip.arrival}`,
    `Asiento: ${formatSeats(seats)} · ${floor}`,
    `Pasajero: ${passenger.fullName}`,
    `Total: ${formatMoney(reservation.total)}`,
    "",
    "Presenta este código al abordar. ¡Buen viaje!",
  ].join("\n");
}

async function buildTicketHtml(reservation: Reservation): Promise<string> {
  const { trip, seats, passenger } = reservation;
  const floor = seats.length > 0 ? getFloorForSeat(seats[0]).label : "";
  const qrSvg = await QRCode.toString(reservation.code, {
    type: "svg",
    margin: 1,
    width: 132,
    color: { dark: "#071A33", light: "#FFFFFF" },
  });
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Boleto ${escapeHtml(reservation.code)} · Laraya Express</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px; background: #F4F6FA; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #0B1B30; }
  .ticket { max-width: 640px; margin: 0 auto; background: #fff; border-radius: 24px; overflow: hidden; box-shadow: 0 18px 50px rgba(7,26,51,.12); }
  .top { background: #071A33; color: #fff; padding: 28px 32px; display: flex; justify-content: space-between; align-items: center; }
  .brand { font-weight: 800; letter-spacing: 1px; font-size: 20px; }
  .brand span { color: #F58220; }
  .brand small { display: block; font-size: 8px; letter-spacing: 4px; color: #C9D4E4; margin-top: 2px; }
  .status { background: #E6F7F0; color: #0F7A55; border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 600; }
  .body { padding: 30px 32px; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 18px; }
  .code-label { font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: #6C7B91; }
  .code { font-size: 24px; font-weight: 800; letter-spacing: .5px; margin-top: 4px; }
  .qr { text-align: center; flex-shrink: 0; }
  .qr svg { width: 104px; height: 104px; display: block; }
  .qr-label { font-size: 8px; letter-spacing: .6px; text-transform: uppercase; color: #6C7B91; margin-top: 4px; }
  .route { display: flex; align-items: center; justify-content: space-between; gap: 16px; background: #F7F9FC; border-radius: 16px; padding: 18px; margin-top: 22px; }
  .city { font-size: 18px; font-weight: 700; }
  .time { font-size: 12px; color: #6C7B91; margin-top: 2px; }
  .arrow { color: #F58220; font-size: 22px; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; margin-top: 24px; }
  .label { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #6C7B91; }
  .value { font-size: 14px; font-weight: 600; margin-top: 3px; }
  .total { margin-top: 24px; padding-top: 18px; border-top: 1px dashed #D5DCE8; display: flex; justify-content: space-between; align-items: center; }
  .total strong { font-size: 24px; color: #D96A0B; }
  .foot { background: #071A33; color: #C9D4E4; padding: 16px 32px; font-size: 11px; }
  .foot strong { color: #F58220; }
</style>
</head>
<body>
  <div class="ticket">
    <div class="top">
      <div class="brand">LARAYA<span>.</span><small>EXPRESS</small></div>
      <div class="status">Reserva confirmada</div>
    </div>
    <div class="body">
      <div class="head">
        <div>
          <div class="code-label">Código de reserva</div>
          <div class="code">${escapeHtml(reservation.code)}</div>
        </div>
        <div class="qr">${qrSvg}<div class="qr-label">Escanea para validar</div></div>
      </div>
      <div class="route">
        <div><div class="city">${escapeHtml(trip.origin)}</div><div class="time">${escapeHtml(trip.departure)}</div></div>
        <div class="arrow">→</div>
        <div style="text-align:right"><div class="city">${escapeHtml(trip.destination)}</div><div class="time">${escapeHtml(trip.arrival)}</div></div>
      </div>
      <div class="grid">
        <div><div class="label">Pasajero</div><div class="value">${escapeHtml(passenger.fullName)}</div></div>
        <div><div class="label">Documento</div><div class="value">${escapeHtml(passenger.documentId)}</div></div>
        <div><div class="label">Fecha</div><div class="value">${escapeHtml(formatLongDate(trip.date))}</div></div>
        <div><div class="label">Asiento</div><div class="value">${escapeHtml(formatSeats(seats))} · ${escapeHtml(floor)}</div></div>
        <div><div class="label">Servicio</div><div class="value">${escapeHtml(trip.service)}</div></div>
        <div><div class="label">Duración</div><div class="value">${Math.floor(trip.durationMin / 60)} h ${String(trip.durationMin % 60).padStart(2, "0")} min</div></div>
      </div>
      <div class="total"><span>Total pagado</span><strong>${escapeHtml(formatMoney(reservation.total))}</strong></div>
    </div>
    <div class="foot">Presenta este boleto y tu documento al abordar. <strong>Laraya Express</strong> · Atención 24/7.</div>
  </div>
</body>
</html>`;
}

function downloadOnWeb(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function downloadTicket(reservation: Reservation): Promise<void> {
  const html = await buildTicketHtml(reservation);
  const filename = `boleto-${reservation.code}.html`;

  if (Platform.OS === "web") {
    if (typeof document === "undefined") return;
    downloadOnWeb(filename, html);
    return;
  }

  const Print = await import("expo-print");
  const Sharing = await import("expo-sharing");
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      dialogTitle: `Boleto ${reservation.code}`,
      UTI: "com.adobe.pdf",
    });
  }
}

export async function shareTicketWhatsApp(reservation: Reservation): Promise<void> {
  const message = buildTicketMessage(reservation);
  const encoded = encodeURIComponent(message);

  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.open(`https://wa.me/?text=${encoded}`, "_blank");
    }
    return;
  }

  const whatsappUrl = `whatsapp://send?text=${encoded}`;
  const supported = await Linking.canOpenURL(whatsappUrl).catch(() => false);
  if (supported) {
    await Linking.openURL(whatsappUrl);
    return;
  }
  await Share.share({ message });
}
