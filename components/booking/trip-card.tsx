import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Chip } from "@/components/ui/chip";
import { Brand, Fonts, cardShadow } from "@/constants/brand";
import { formatDuration, formatPrice } from "@/lib/booking/format";
import type { Trip } from "@/types/booking";

interface TripCardProps {
  trip: Trip;
  selected: boolean;
  onSelect: () => void;
}

export function TripCard({ trip, selected, onSelect }: TripCardProps) {
  const premium = trip.service === "Premium";

  return (
    <Pressable
      onPress={onSelect}
      accessibilityRole="button"
      accessibilityLabel={`Viaje ${trip.departure} a ${trip.arrival}, ${trip.service}, ${formatPrice(trip.price)}`}
      style={[
        styles.card,
        trip.recommended && styles.cardRecommended,
        selected && styles.cardSelected,
      ]}
    >
      {trip.recommended ? (
        <View style={styles.badge}>
          <Ionicons name="star" size={10} color={Brand.navy} />
          <Text style={styles.badgeText}>Recomendado</Text>
        </View>
      ) : null}

      <View style={styles.topRow}>
        <View style={styles.timeColumn}>
          <Text style={styles.departure}>{trip.departure}</Text>
          <Text style={styles.city}>{trip.origin}</Text>
        </View>

        <View style={styles.durationColumn}>
          <Text style={styles.duration}>{formatDuration(trip.durationMin)}</Text>
          <View style={styles.routeLine}>
            <View style={styles.dot} />
            <View style={styles.line} />
            <Ionicons name="bus" size={15} color={Brand.orange} />
            <View style={styles.line} />
            <View style={[styles.dot, styles.dotEnd]} />
          </View>
        </View>

        <View style={styles.timeColumnRight}>
          <Text style={styles.arrival}>{trip.arrival}</Text>
          <Text style={styles.city}>{trip.destination}</Text>
        </View>
      </View>

      <View style={styles.priceRow}>
        <View style={styles.priceBlock}>
          <Text style={styles.price}>{formatPrice(trip.price)}</Text>
          <Text style={styles.perPassenger}>por pasajero</Text>
        </View>
        <Chip
          label={trip.service}
          tone={premium ? "orange" : "info"}
          dot
        />
      </View>

      <View style={styles.divider} />

      <View style={styles.bottomRow}>
        <View style={styles.seatsInfo}>
          <Ionicons name="people-outline" size={15} color={Brand.muted} />
          <Text style={styles.seatsText}>
            <Text style={styles.seatsStrong}>{trip.seatsAvailable}</Text> asientos disponibles
          </Text>
        </View>
        <View style={[styles.selectPill, selected && styles.selectPillSelected]}>
          {selected ? <Ionicons name="checkmark" size={15} color={Brand.white} /> : null}
          <Text style={styles.selectLabel}>{selected ? "Seleccionado" : "Seleccionar"}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.white,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#E9EDF4",
    padding: 16,
    paddingTop: 18,
    gap: 12,
    marginTop: 14,
    ...cardShadow,
  },
  cardRecommended: {
    borderColor: "#F7C08C",
  },
  cardSelected: {
    borderColor: Brand.orange,
    borderWidth: 2,
    backgroundColor: "#FFFDF9",
  },
  badge: {
    position: "absolute",
    top: -12,
    left: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Brand.orange,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 10,
    color: Brand.navy,
    letterSpacing: 0.2,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeColumn: {
    minWidth: 74,
  },
  timeColumnRight: {
    minWidth: 74,
    alignItems: "flex-end",
  },
  departure: {
    fontFamily: Fonts.headingBold,
    fontSize: 21,
    color: Brand.navy,
    letterSpacing: -0.4,
  },
  arrival: {
    fontFamily: Fonts.headingBold,
    fontSize: 21,
    color: Brand.navy,
    letterSpacing: -0.4,
  },
  city: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10.5,
    color: Brand.muted,
    marginTop: 1,
  },
  durationColumn: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
  },
  duration: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10.5,
    color: Brand.muted,
  },
  routeLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    alignSelf: "stretch",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: Brand.muted,
    backgroundColor: Brand.white,
  },
  dotEnd: {
    borderColor: Brand.orange,
    backgroundColor: Brand.orange,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: Brand.lineStrong,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  priceBlock: {
    gap: 1,
  },
  price: {
    fontFamily: Fonts.headingBold,
    fontSize: 22,
    color: Brand.orangeDark,
    letterSpacing: -0.5,
  },
  perPassenger: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Brand.muted,
  },
  divider: {
    height: 1,
    backgroundColor: Brand.line,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  seatsInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flex: 1,
  },
  seatsText: {
    fontFamily: Fonts.body,
    fontSize: 11.5,
    color: Brand.muted,
    flexShrink: 1,
  },
  seatsStrong: {
    fontFamily: Fonts.bodySemi,
    color: Brand.navy,
  },
  selectPill: {
    width: 132,
    height: 38,
    borderRadius: 12,
    backgroundColor: Brand.orange,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  selectPillSelected: {
    backgroundColor: Brand.navy,
  },
  selectLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Brand.white,
  },
});
