import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

import { BcvPaymentCard } from "@/components/booking/bcv-payment-card";
import { BookingMissing } from "@/components/booking/booking-missing";
import { FlowHeader } from "@/components/booking/flow-header";
import { AppButton } from "@/components/ui/app-button";
import { AppScreen, BottomBar } from "@/components/ui/app-screen";
import { Chip } from "@/components/ui/chip";
import { OptionRow } from "@/components/ui/option-row";
import { Brand, Fonts } from "@/constants/brand";
import { useBooking } from "@/context/booking-context";
import {
  formatLongDate,
  formatMoney,
  formatSeats,
} from "@/lib/booking/format";
import { calculateFare } from "@/lib/booking/pricing";
import { getFloorForSeat } from "@/lib/booking/seats";
import type { PaymentMethod } from "@/types/booking";

const PAYMENT_METHODS: { id: PaymentMethod; label: string; description: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: "card", label: "Tarjeta de crédito", description: "Visa, Mastercard, Amex", icon: "card-outline" },
  { id: "mobile", label: "Pago móvil", description: "Banesco, Mercantil, Provincial", icon: "phone-portrait-outline" },
  { id: "transfer", label: "Transferencia bancaria", description: "Transferencia nacional", icon: "business-outline" },
];

export default function SummaryScreen() {
  const {
    trip,
    seats,
    passenger,
    paymentMethod,
    setPaymentMethod,
    confirmBooking,
  } = useBooking();

  if (!trip || seats.length === 0) {
    return (
      <BookingMissing
        title="Tu reserva está incompleta"
        message="Necesitamos un viaje y tus asientos antes de confirmar."
      />
    );
  }

  const fare = calculateFare(trip.price, seats.length);
  const floor = getFloorForSeat(seats[0]).label;

  const confirm = () => {
    const reservation = confirmBooking();
    if (!reservation) return;
    router.replace({ pathname: "/booking/confirmation", params: { id: reservation.id } });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <FlowHeader
        activeStep={2}
        title="Resumen de tu reserva"
        subtitle="Revisa los detalles antes de confirmar"
        onBack={() => router.back()}
      />
      <AppScreen
        contentStyle={styles.content}
        footer={
          <BottomBar>
            <View style={styles.footerRow}>
              <View>
                <Text style={styles.footerLabel}>Total a pagar</Text>
                <Text style={styles.footerTotal}>{formatMoney(fare.total)}</Text>
              </View>
              <AppButton
                label="Confirmar Reserva"
                size="lg"
                onPress={confirm}
                iconRight={<Ionicons name="arrow-forward" size={17} color={Brand.navy} />}
                style={styles.confirmButton}
              />
            </View>
          </BottomBar>
        }
      >
        <LinearGradient
          colors={[Brand.navyMid, Brand.navy]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.tripCard}
        >
          <View style={styles.tripTop}>
            <View style={styles.busBadge}>
              <Ionicons name="bus" size={20} color={Brand.orange} />
            </View>
            <View style={styles.tripRoute}>
              <Text style={styles.tripCities}>
                {trip.origin} <Text style={styles.tripArrow}>→</Text> {trip.destination}
              </Text>
              <Text style={styles.tripDate}>
                {formatLongDate(trip.date)} · {trip.departure} - {trip.arrival}
              </Text>
            </View>
            <Chip label={trip.service} tone="orange" />
          </View>
          <View style={styles.tripBottom}>
            <View style={styles.tripMeta}>
              <Ionicons name="time-outline" size={13} color="#B9C7DA" />
              <Text style={styles.tripMetaText}>
                {Math.floor(trip.durationMin / 60)} h {String(trip.durationMin % 60).padStart(2, "0")} min
              </Text>
            </View>
            <View style={styles.tripMeta}>
              <Ionicons name="grid-outline" size={13} color="#B9C7DA" />
              <Text style={styles.tripMetaText}>
                Asiento {formatSeats(seats)} · {floor}
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Detalles del pasajero</Text>
          <AppButton
            label="Editar"
            variant="ghost"
            size="sm"
            onPress={() => router.back()}
            textStyle={styles.editText}
            style={styles.editButton}
          />
        </View>

        <View style={styles.detailsCard}>
          <DetailRow icon="person-outline" label="Pasajero" value={passenger.fullName} />
          <View style={styles.divider} />
          <DetailRow icon="card-outline" label="Documento" value={passenger.documentId} />
          <View style={styles.divider} />
          <DetailRow icon="mail-outline" label="Correo" value={passenger.email} />
          <View style={styles.divider} />
          <DetailRow icon="call-outline" label="Teléfono" value={passenger.phone} />
        </View>

        <Text style={[styles.sectionTitle, styles.paymentTitle]}>Método de pago</Text>
        <View>
          {PAYMENT_METHODS.map((method) => (
            <OptionRow
              key={method.id}
              icon={method.icon}
              label={method.label}
              description={method.description}
              selected={paymentMethod === method.id}
              onPress={() => setPaymentMethod(method.id)}
              compact
            />
          ))}
        </View>

        <View style={styles.fareCard}>
          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Subtotal</Text>
            <Text style={styles.fareValue}>{formatMoney(fare.subtotal)}</Text>
          </View>
          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Impuestos</Text>
            <Text style={styles.fareValue}>{formatMoney(fare.taxes)}</Text>
          </View>
          <View style={styles.fareDivider} />
          <View style={styles.fareRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatMoney(fare.total)}</Text>
          </View>
        </View>

        <BcvPaymentCard totalUsd={fare.total} />

        <View style={styles.secure}>
          <Ionicons name="lock-closed-outline" size={14} color={Brand.success} />
          <Text style={styles.secureText}>
            Pago simulado y protegido. No se realizará ningún cargo real en esta demo.
          </Text>
        </View>
      </AppScreen>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Ionicons name={icon} size={15} color={Brand.orangeDark} />
      </View>
      <View style={styles.detailText}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  tripCard: {
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  tripTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  busBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(245,130,32,0.15)",
    borderWidth: 1,
    borderColor: "rgba(245,130,32,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  tripRoute: {
    flex: 1,
    gap: 2,
  },
  tripCities: {
    fontFamily: Fonts.headingSemi,
    fontSize: 15,
    color: Brand.white,
  },
  tripArrow: {
    color: Brand.orange,
  },
  tripDate: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    color: "#B9C7DA",
  },
  tripBottom: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
    paddingTop: 10,
  },
  tripMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  tripMetaText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10.5,
    color: "#D6DFEC",
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 22,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: Fonts.headingBold,
    fontSize: 17,
    color: Brand.navy,
  },
  editButton: {
    paddingHorizontal: 8,
    height: 30,
  },
  editText: {
    color: Brand.orangeDark,
    fontSize: 12,
  },
  detailsCard: {
    backgroundColor: Brand.white,
    borderRadius: 18,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Brand.line,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 11,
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
  divider: {
    height: 1,
    backgroundColor: Brand.line,
    marginLeft: 42,
  },
  paymentTitle: {
    marginTop: 22,
    marginBottom: 10,
  },
  fareCard: {
    backgroundColor: Brand.white,
    borderRadius: 18,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: Brand.line,
    gap: 8,
  },
  fareRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fareLabel: {
    fontFamily: Fonts.body,
    fontSize: 12.5,
    color: Brand.muted,
  },
  fareValue: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12.5,
    color: Brand.inkSoft,
  },
  fareDivider: {
    height: 1,
    backgroundColor: Brand.line,
    marginVertical: 4,
  },
  totalLabel: {
    fontFamily: Fonts.headingBold,
    fontSize: 16,
    color: Brand.navy,
  },
  totalValue: {
    fontFamily: Fonts.headingBold,
    fontSize: 22,
    color: Brand.orangeDark,
    letterSpacing: -0.4,
  },
  secure: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 16,
  },
  secureText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: Brand.muted,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  footerLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: Brand.muted,
  },
  footerTotal: {
    fontFamily: Fonts.headingBold,
    fontSize: 22,
    color: Brand.navy,
  },
  confirmButton: {
    flex: 1,
    maxWidth: 230,
  },
});
