import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Brand, Fonts } from "@/constants/brand";
import { formatLongDate, formatSeats } from "@/lib/booking/format";
import type { Reservation } from "@/types/booking";

interface UpcomingTripCardProps {
  reservation: Reservation;
  onPress: () => void;
}

export function UpcomingTripCard({ reservation, onPress }: UpcomingTripCardProps) {
  const { trip, seats } = reservation;

  return (
    <LinearGradient
      colors={[Brand.navyMid, Brand.navy]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={styles.glow} />
      <View style={styles.header}>
        <View style={styles.headerLabel}>
          <View style={styles.pulse} />
          <Text style={styles.eyebrow}>Tu próximo viaje</Text>
        </View>
        <View style={styles.codePill}>
          <Text style={styles.code}>{reservation.code}</Text>
        </View>
      </View>

      <Text style={styles.route}>
        {trip.origin} <Text style={styles.arrow}>→</Text> {trip.destination}
      </Text>

      <View style={styles.metaRow}>
        <View style={styles.meta}>
          <Ionicons name="calendar-outline" size={14} color={Brand.orangeLight} />
          <Text style={styles.metaText}>{formatLongDate(trip.date)}</Text>
        </View>
        <View style={styles.meta}>
          <Ionicons name="time-outline" size={14} color={Brand.orangeLight} />
          <Text style={styles.metaText}>
            {trip.departure} · {trip.arrival}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.seatPill}>
          <Ionicons name="grid-outline" size={13} color={Brand.white} />
          <Text style={styles.seatText}>Asiento {formatSeats(seats)}</Text>
        </View>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel="Ver boleto del próximo viaje"
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.buttonText}>Ver boleto</Text>
          <Ionicons name="arrow-forward" size={14} color={Brand.navy} />
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    padding: 18,
    overflow: "hidden",
    marginTop: 12,
  },
  glow: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(245,130,32,0.22)",
    top: -90,
    right: -50,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  headerLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  pulse: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Brand.orange,
  },
  eyebrow: {
    fontFamily: Fonts.bodySemi,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: Brand.orangeLight,
  },
  codePill: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  code: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9.5,
    color: "#C9D6E8",
    letterSpacing: 0.3,
  },
  route: {
    fontFamily: Fonts.headingBold,
    fontSize: 22,
    color: Brand.white,
    marginTop: 14,
    letterSpacing: -0.4,
  },
  arrow: {
    color: Brand.orange,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 10,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  metaText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11.5,
    color: "#D6DFEC",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    gap: 8,
  },
  seatPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  seatText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Brand.white,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Brand.orange,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  buttonText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Brand.navy,
  },
});
