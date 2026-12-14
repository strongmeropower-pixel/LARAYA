import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BookingMissing } from "@/components/booking/booking-missing";
import { TicketCard } from "@/components/booking/ticket-card";
import { LarayaLogo } from "@/components/brand/logo";
import { AppButton } from "@/components/ui/app-button";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Chip, type ChipTone } from "@/components/ui/chip";
import { Brand, Fonts, MAX_WIDTH } from "@/constants/brand";
import { useBooking } from "@/context/booking-context";
import { formatLongDate, formatMoney, formatSeats } from "@/lib/booking/format";
import { getFloorForSeat } from "@/lib/booking/seats";
import { downloadTicket, shareTicketWhatsApp } from "@/lib/ticket-actions";
import type { PaymentMethod, ReservationStatus } from "@/types/booking";

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  card: "Tarjeta de crédito",
  mobile: "Pago móvil",
  transfer: "Transferencia bancaria",
};

const STATUS_TONE: Record<ReservationStatus, ChipTone> = {
  Confirmada: "success",
  Completada: "info",
  Cancelada: "danger",
};

export default function TicketDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getReservation, cancelReservation } = useBooking();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const reservation = getReservation(String(id ?? ""));

  if (!reservation) {
    return (
      <BookingMissing
        title="Boleto no encontrado"
        message="Puede que la reserva haya sido eliminada o el enlace ya no sea válido."
      />
    );
  }

  const { trip, seats } = reservation;
  const floor = seats.length > 0 ? getFloorForSeat(seats[0]).label : "";

  const handleDownload = async () => {
    try {
      setMessage(null);
      await downloadTicket(reservation);
    } catch {
      setMessage("No pudimos generar la descarga. Intenta de nuevo.");
    }
  };

  const handleShare = async () => {
    try {
      setMessage(null);
      await shareTicketWhatsApp(reservation);
    } catch {
      setMessage("No pudimos abrir WhatsApp. Intenta de nuevo.");
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient colors={["#0C2442", Brand.navy]} style={styles.header}>
        <View style={[styles.headerInner, { paddingTop: insets.top + 10 }]}>
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Volver"
              style={({ pressed }) => [styles.headerButton, pressed && { opacity: 0.7 }]}
            >
              <Ionicons name="chevron-back" size={20} color={Brand.white} />
            </Pressable>
            <LarayaLogo size="sm" tone="light" />
            <View style={styles.headerButton} />
          </View>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Tu boleto</Text>
            <Chip label={reservation.status} tone={STATUS_TONE[reservation.status]} dot />
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
      >
        <View style={styles.content}>
          <TicketCard reservation={reservation} notchColor={Brand.background} />

          <View style={styles.detailsCard}>
            <Text style={styles.cardTitle}>Detalles del viaje</Text>
            <DetailRow icon="bus-outline" label="Servicio" value={`${trip.service} · ${formatLongDate(trip.date)}`} />
            <DetailRow icon="time-outline" label="Horario" value={`${trip.departure} - ${trip.arrival}`} />
            <DetailRow icon="grid-outline" label="Asiento" value={`${formatSeats(seats)} · ${floor}`} />
            <DetailRow icon="card-outline" label="Método de pago" value={PAYMENT_LABELS[reservation.paymentMethod]} />
            <DetailRow
              icon="receipt-outline"
              label="Comprado el"
              value={new Date(reservation.createdAt).toLocaleDateString("es-VE")}
              last
            />
          </View>

          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Total pagado</Text>
            <Text style={styles.totalValue}>{formatMoney(reservation.total)}</Text>
          </View>

          <View style={styles.actions}>
            <AppButton
              label="Descargar Boleto"
              variant="dark"
              size="lg"
              onPress={handleDownload}
              icon={<Ionicons name="download-outline" size={18} color={Brand.white} />}
            />
            <AppButton
              label="Compartir por WhatsApp"
              variant="whatsapp"
              size="lg"
              onPress={handleShare}
              icon={<Ionicons name="logo-whatsapp" size={19} color="#063A21" />}
            />
          </View>

          {message ? <Text style={styles.message}>{message}</Text> : null}

          {reservation.status === "Confirmada" ? (
            <Pressable
              onPress={() => setCancelOpen(true)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.cancelLink, pressed && { opacity: 0.6 }]}
            >
              <Ionicons name="close-circle-outline" size={15} color={Brand.danger} />
              <Text style={styles.cancelText}>Cancelar reserva</Text>
            </Pressable>
          ) : null}

          <Text style={styles.note}>
            Presenta este boleto y tu documento de identidad al abordar. Llega 20 minutos antes de
            la salida.
          </Text>
        </View>
      </ScrollView>

      <BottomSheet
        visible={cancelOpen}
        title="¿Cancelar esta reserva?"
        subtitle="Se liberarán tus asientos y el boleto dejará de ser válido."
        onClose={() => setCancelOpen(false)}
      >
        <View style={styles.sheetSummary}>
          <Text style={styles.sheetRoute}>
            {trip.origin} → {trip.destination}
          </Text>
          <Text style={styles.sheetMeta}>
            {formatLongDate(trip.date)} · {trip.departure} · Asiento {formatSeats(seats)}
          </Text>
        </View>
        <View style={styles.sheetActions}>
          <AppButton
            label="Mantener reserva"
            variant="secondary"
            onPress={() => setCancelOpen(false)}
          />
          <AppButton
            label="Sí, cancelar reserva"
            variant="danger"
            onPress={() => {
              cancelReservation(reservation.id);
              setCancelOpen(false);
            }}
          />
        </View>
      </BottomSheet>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
  last = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.detailRow, !last && styles.detailBorder]}>
      <View style={styles.detailIcon}>
        <Ionicons name={icon} size={15} color={Brand.orangeDark} />
      </View>
      <View style={styles.detailText}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  header: {
    paddingBottom: 18,
  },
  headerInner: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 40,
  },
  headerButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
  },
  title: {
    fontFamily: Fonts.headingBold,
    fontSize: 26,
    color: Brand.white,
    letterSpacing: -0.5,
  },
  content: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  detailsCard: {
    backgroundColor: Brand.white,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingTop: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: Brand.line,
  },
  cardTitle: {
    fontFamily: Fonts.headingBold,
    fontSize: 15,
    color: Brand.navy,
    marginBottom: 6,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
  },
  detailBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Brand.line,
  },
  detailIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  detailText: {
    flex: 1,
    gap: 1,
  },
  detailLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9.5,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: Brand.muted,
  },
  detailValue: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12.5,
    color: Brand.navy,
  },
  totalCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Brand.navy,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginTop: 12,
  },
  totalLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: "#B9C7DA",
  },
  totalValue: {
    fontFamily: Fonts.headingBold,
    fontSize: 21,
    color: Brand.orangeLight,
  },
  actions: {
    gap: 10,
    marginTop: 16,
  },
  message: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11.5,
    color: Brand.danger,
    textAlign: "center",
    marginTop: 8,
  },
  cancelLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    marginTop: 18,
    paddingVertical: 6,
  },
  cancelText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Brand.danger,
  },
  note: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: Brand.muted,
    textAlign: "center",
    marginTop: 10,
    paddingHorizontal: 12,
  },
  sheetSummary: {
    backgroundColor: "#F7F9FC",
    borderRadius: 14,
    padding: 14,
    gap: 3,
    marginBottom: 14,
  },
  sheetRoute: {
    fontFamily: Fonts.headingSemi,
    fontSize: 15,
    color: Brand.navy,
  },
  sheetMeta: {
    fontFamily: Fonts.body,
    fontSize: 11.5,
    color: Brand.muted,
  },
  sheetActions: {
    gap: 9,
  },
});
