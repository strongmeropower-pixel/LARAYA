import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { BookingMissing } from "@/components/booking/booking-missing";
import { FlowHeader } from "@/components/booking/flow-header";
import { TripCard } from "@/components/booking/trip-card";
import { AppButton } from "@/components/ui/app-button";
import { AppScreen, BottomBar } from "@/components/ui/app-screen";
import { Brand, Fonts } from "@/constants/brand";
import { useBooking } from "@/context/booking-context";
import { formatLongDate, formatMoney, formatShortDate } from "@/lib/booking/format";
import { getTripsFor } from "@/lib/booking/trips";
import type { Trip } from "@/types/booking";

export default function SelectTripScreen() {
  const { search, trip, setTrip, setSeats } = useBooking();
  const [selectedId, setSelectedId] = useState<string | null>(trip?.id ?? null);

  const trips = useMemo(
    () => getTripsFor(search.origin, search.destination, search.date),
    [search.origin, search.destination, search.date],
  );

  if (search.origin === search.destination) {
    return <BookingMissing title="Elige un destino diferente" message="El origen y el destino no pueden ser la misma ciudad." />;
  }

  const selected = trips.find((item) => item.id === selectedId) ?? null;

  const handleSelect = (nextTrip: Trip) => {
    setSelectedId(nextTrip.id);
    if (trip?.id !== nextTrip.id) {
      setSeats([]);
    }
    setTrip(nextTrip);
  };

  const goToSeats = () => {
    if (!selected) return;
    setTrip(selected);
    router.push("/booking/seats");
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <FlowHeader
        activeStep={1}
        title="Selecciona tu viaje"
        subtitle={`${search.origin} → ${search.destination} · ${formatLongDate(search.date)}`}
        onBack={() => router.back()}
      />
      <AppScreen
        contentStyle={styles.content}
        footer={
          <BottomBar>
            <View style={styles.footerRow}>
              <View>
                <Text style={styles.footerLabel}>Total estimado</Text>
                <Text style={styles.footerTotal}>
                  {selected ? formatMoney(selected.price * search.passengers) : "—"}
                </Text>
              </View>
              <AppButton
                label="Continuar"
                size="lg"
                onPress={goToSeats}
                disabled={!selected}
                iconRight={<Ionicons name="arrow-forward" size={17} color={Brand.navy} />}
                style={styles.continueButton}
              />
            </View>
          </BottomBar>
        }
      >
        <View style={styles.journeyCard}>
          <View style={styles.journeyRoute}>
            <View style={styles.journeyPoint}>
              <Text style={styles.journeyLabel}>Origen</Text>
              <Text style={styles.journeyCity}>{search.origin}</Text>
            </View>
            <View style={styles.journeyArrow}>
              <Ionicons name="arrow-forward" size={16} color={Brand.white} />
            </View>
            <View style={[styles.journeyPoint, styles.journeyPointRight]}>
              <Text style={styles.journeyLabel}>Destino</Text>
              <Text style={styles.journeyCity}>{search.destination}</Text>
            </View>
          </View>
          <View style={styles.journeyMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={14} color={Brand.orangeLight} />
              <Text style={styles.metaText}>{formatShortDate(search.date)}</Text>
            </View>
            <View style={styles.metaDot} />
            <View style={styles.metaItem}>
              <Ionicons name="people-outline" size={14} color={Brand.orangeLight} />
              <Text style={styles.metaText}>
                {search.passengers} {search.passengers === 1 ? "pasajero" : "pasajeros"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Elige tu horario</Text>
          <Text style={styles.sectionCount}>{trips.length} salidas</Text>
        </View>

        {trips.map((item) => (
          <TripCard
            key={item.id}
            trip={item}
            selected={selectedId === item.id}
            onSelect={() => handleSelect(item)}
          />
        ))}

        <View style={styles.note}>
          <View style={styles.noteIcon}>
            <Ionicons name="shield-checkmark-outline" size={18} color={Brand.success} />
          </View>
          <Text style={styles.noteText}>
            Puedes cambiar tu horario hasta 24 horas antes de la salida sin costo adicional.
          </Text>
        </View>
      </AppScreen>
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
    paddingBottom: 8,
  },
  journeyCard: {
    backgroundColor: Brand.navy,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  journeyRoute: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  journeyPoint: {
    flex: 1,
    gap: 2,
  },
  journeyPointRight: {
    alignItems: "flex-end",
  },
  journeyLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: "#9FB0C7",
  },
  journeyCity: {
    fontFamily: Fonts.headingSemi,
    fontSize: 16,
    color: Brand.white,
  },
  journeyArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Brand.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  journeyMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
    paddingTop: 10,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  metaText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: "#D6DFEC",
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#6E819B",
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginTop: 22,
    marginBottom: 2,
  },
  sectionTitle: {
    fontFamily: Fonts.headingBold,
    fontSize: 19,
    color: Brand.navy,
    letterSpacing: -0.2,
  },
  sectionCount: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11.5,
    color: Brand.muted,
  },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Brand.white,
    borderRadius: 16,
    padding: 14,
    marginTop: 22,
    borderWidth: 1,
    borderColor: Brand.line,
  },
  noteIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: Brand.successSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  noteText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
    color: Brand.muted,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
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
    letterSpacing: -0.4,
  },
  continueButton: {
    width: 176,
  },
});
