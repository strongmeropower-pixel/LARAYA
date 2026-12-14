import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";

import { LarayaLogo } from "@/components/brand/logo";
import { Brand, Fonts } from "@/constants/brand";
import { formatLongDate, formatShortDate, formatSeats } from "@/lib/booking/format";
import { getFloorForSeat } from "@/lib/booking/seats";
import type { Reservation } from "@/types/booking";

interface TicketCardProps {
  reservation: Reservation;
  notchColor?: string;
}

export function TicketCard({ reservation, notchColor = Brand.background }: TicketCardProps) {
  const { trip, seats, passenger } = reservation;
  const floor = seats.length > 0 ? getFloorForSeat(seats[0]).label : "";

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.codeBlock}>
          <LarayaLogo size="sm" tone="dark" />
          <Text style={styles.codeLabel}>Código de reserva</Text>
          <Text style={styles.code}>{reservation.code}</Text>
          <Text style={styles.date}>{formatShortDate(trip.date)}</Text>
        </View>
        <View style={styles.qrBox}>
          <QRCode
            value={`LRX|${reservation.code}|${trip.origin}|${trip.destination}|${trip.date}|${trip.departure}|${seats.join(",")}`}
            size={92}
            color={Brand.navy}
            backgroundColor={Brand.white}
            ecl="M"
          />
        </View>
      </View>

      <View style={styles.dashed}>
        <View style={[styles.notch, styles.notchLeft, { backgroundColor: notchColor }]} />
        <View style={styles.dashLine} />
        <View style={[styles.notch, styles.notchRight, { backgroundColor: notchColor }]} />
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="person-outline" size={15} color={Brand.orangeDark} />
        <View style={styles.infoText}>
          <Text style={styles.infoLabel}>Pasajero</Text>
          <Text style={styles.infoValue}>{passenger.fullName}</Text>
        </View>
      </View>

      <View style={styles.routeRow}>
        <View style={styles.routePoint}>
          <Text style={styles.city}>{trip.origin}</Text>
          <Text style={styles.time}>{trip.departure}</Text>
        </View>
        <View style={styles.routeCenter}>
          <View style={styles.routeLine} />
          <Ionicons name="bus" size={16} color={Brand.orange} />
          <View style={styles.routeLine} />
        </View>
        <View style={[styles.routePoint, styles.routePointRight]}>
          <Text style={styles.city}>{trip.destination}</Text>
          <Text style={styles.time}>{trip.arrival}</Text>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View>
          <Text style={styles.infoLabel}>Fecha</Text>
          <Text style={styles.smallValue}>{formatLongDate(trip.date)}</Text>
        </View>
        <View style={styles.seatBlock}>
          <Text style={styles.infoLabel}>Asiento</Text>
          <Text style={styles.seat}>{formatSeats(seats)}</Text>
          <Text style={styles.floor}>{floor}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Ionicons name="shield-checkmark-outline" size={13} color={Brand.muted} />
        <Text style={styles.footerText}>Boleto digital verificable · Laraya Express</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.white,
    borderRadius: 20,
    padding: 16,
    overflow: "hidden",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  codeBlock: {
    flex: 1,
    gap: 4,
    paddingTop: 2,
  },
  codeLabel: {
    marginTop: 8,
    fontFamily: Fonts.bodySemi,
    fontSize: 9,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: Brand.muted,
  },
  code: {
    fontFamily: Fonts.headingBold,
    fontSize: 16,
    letterSpacing: 0.2,
    color: Brand.navy,
  },
  date: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Brand.muted,
  },
  qrBox: {
    padding: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Brand.line,
    backgroundColor: Brand.white,
  },
  dashed: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: -16,
    marginVertical: 14,
  },
  dashLine: {
    flex: 1,
    borderTopWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#DCE3EE",
  },
  notch: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  notchLeft: {
    marginLeft: -9,
  },
  notchRight: {
    marginRight: -9,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 12,
  },
  infoText: {
    gap: 1,
  },
  infoLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9.5,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: Brand.muted,
  },
  infoValue: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Brand.navy,
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F7F9FC",
    borderRadius: 14,
    padding: 12,
  },
  routePoint: {
    gap: 1,
    minWidth: 80,
  },
  routePointRight: {
    alignItems: "flex-end",
  },
  city: {
    fontFamily: Fonts.headingSemi,
    fontSize: 13.5,
    color: Brand.navy,
  },
  time: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Brand.muted,
  },
  routeCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  routeLine: {
    flex: 1,
    height: 1,
    backgroundColor: Brand.lineStrong,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 14,
  },
  smallValue: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Brand.navy,
    marginTop: 2,
  },
  seatBlock: {
    alignItems: "flex-end",
  },
  seat: {
    fontFamily: Fonts.headingBold,
    fontSize: 22,
    color: Brand.orangeDark,
    lineHeight: 26,
  },
  floor: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Brand.muted,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Brand.line,
  },
  footerText: {
    fontFamily: Fonts.body,
    fontSize: 9.5,
    color: Brand.muted,
  },
});
