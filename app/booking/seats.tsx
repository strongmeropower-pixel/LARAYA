import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BookingMissing } from "@/components/booking/booking-missing";
import { FlowHeader } from "@/components/booking/flow-header";
import { SeatMap } from "@/components/booking/seat-map";
import { AppButton } from "@/components/ui/app-button";
import { AppScreen, BottomBar } from "@/components/ui/app-screen";
import { Brand, Fonts } from "@/constants/brand";
import { useBooking } from "@/context/booking-context";
import { formatMoney } from "@/lib/booking/format";
import {
  getFloorForSeat,
  getTakenSeats,
  SEAT_FLOORS,
} from "@/lib/booking/seats";

type FloorId = "upper" | "lower";

export default function SeatsScreen() {
  const { trip, search, seats, toggleSeat, getReservedSeatsFor } = useBooking();
  const [floorId, setFloorId] = useState<FloorId>("upper");

  if (!trip) {
    return (
      <BookingMissing
        title="Primero elige tu horario"
        message="Selecciona un viaje para ver los asientos disponibles."
      />
    );
  }

  const floor = SEAT_FLOORS.find((item) => item.id === floorId) ?? SEAT_FLOORS[0];
  const taken = getTakenSeats(trip.id, getReservedSeatsFor(trip));
  const total = trip.price * seats.length;
  const complete = seats.length === search.passengers;
  const firstSeatFloor = seats.length > 0 ? getFloorForSeat(seats[0]).label : floor.label;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <FlowHeader
        activeStep={1}
        title="Selecciona tu asiento"
        subtitle={`${trip.origin} → ${trip.destination} · ${trip.departure} · ${trip.service}`}
        onBack={() => router.back()}
      />
      <AppScreen
        contentStyle={styles.content}
        footer={
          <BottomBar>
            <View style={styles.footerRow}>
              <View>
                <Text style={styles.footerLabel}>Total</Text>
                <Text style={styles.footerTotal}>{seats.length > 0 ? formatMoney(total) : "—"}</Text>
              </View>
              <AppButton
                label="Continuar"
                size="lg"
                onPress={() => router.push("/booking/passenger")}
                disabled={!complete}
                iconRight={<Ionicons name="arrow-forward" size={17} color={Brand.navy} />}
                style={styles.continueButton}
              />
            </View>
          </BottomBar>
        }
      >
        <View style={styles.floorTabs}>
          {SEAT_FLOORS.map((item) => {
            const active = item.id === floorId;
            return (
              <Pressable
                key={item.id}
                onPress={() => setFloorId(item.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.floorTab,
                  active && styles.floorTabActive,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={[styles.floorLabel, active && styles.floorLabelActive]}>
                  {item.label}
                </Text>
                <Text style={[styles.floorCount, active && styles.floorCountActive]}>
                  {item.seatNumbers.length} asientos
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.swatch, styles.swatchAvailable]} />
            <Text style={styles.legendText}>Disponible</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.swatch, styles.swatchSelected]} />
            <Text style={styles.legendText}>Seleccionado</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.swatch, styles.swatchTaken]} />
            <Text style={styles.legendText}>Ocupado</Text>
          </View>
        </View>

        <SeatMap floor={floor} selected={seats} taken={taken} onToggle={toggleSeat} />

        <Text style={styles.helper}>
          {search.passengers > 1
            ? `Selecciona ${search.passengers} asientos (${seats.length} de ${search.passengers}).`
            : "Toca el asiento que prefieras para tu viaje."}
        </Text>

        <LinearGradient
          colors={[Brand.navyMid, Brand.navy]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.selectionCard}
        >
          <View style={styles.selectionGlow} />
          <View style={styles.selectionText}>
            <Text style={styles.selectionLabel}>Tu asiento</Text>
            <Text style={styles.selectionValue}>
              {seats.length > 0 ? `N° ${seats.join(" · ")}` : "—"}
            </Text>
            <Text style={styles.selectionMeta}>
              {seats.length > 0
                ? `${firstSeatFloor} · ${seats.length} de ${search.passengers} seleccionados`
                : "Aún no has elegido un asiento"}
            </Text>
          </View>
          <View style={styles.busIcon}>
            <Ionicons name="bus" size={30} color={Brand.orange} />
          </View>
        </LinearGradient>

        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          style={({ pressed }) => [styles.backLink, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="arrow-back" size={14} color={Brand.muted} />
          <Text style={styles.backLinkText}>Volver a horarios</Text>
        </Pressable>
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
  },
  floorTabs: {
    flexDirection: "row",
    gap: 10,
  },
  floorTab: {
    flex: 1,
    backgroundColor: Brand.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Brand.line,
    paddingVertical: 10,
    alignItems: "center",
    gap: 1,
  },
  floorTabActive: {
    backgroundColor: Brand.navy,
    borderColor: Brand.navy,
  },
  floorLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Brand.inkSoft,
  },
  floorLabelActive: {
    color: Brand.white,
  },
  floorCount: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Brand.muted,
  },
  floorCountActive: {
    color: "#A9B9CE",
  },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 18,
    marginTop: 14,
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  swatchAvailable: {
    backgroundColor: Brand.white,
    borderColor: "#D7DFEB",
  },
  swatchSelected: {
    backgroundColor: Brand.orange,
    borderColor: Brand.orange,
  },
  swatchTaken: {
    backgroundColor: "#E9EDF3",
    borderColor: "#E9EDF3",
  },
  legendText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10.5,
    color: Brand.muted,
  },
  helper: {
    fontFamily: Fonts.body,
    fontSize: 11.5,
    color: Brand.muted,
    textAlign: "center",
    marginTop: 12,
  },
  selectionCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 18,
    padding: 16,
    marginTop: 14,
    overflow: "hidden",
  },
  selectionGlow: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "rgba(245,130,32,0.18)",
    right: -30,
    top: -40,
  },
  selectionText: {
    gap: 2,
  },
  selectionLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 9.5,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: Brand.orangeLight,
  },
  selectionValue: {
    fontFamily: Fonts.headingBold,
    fontSize: 26,
    lineHeight: 32,
    color: Brand.white,
    letterSpacing: -0.5,
  },
  selectionMeta: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    color: "#B9C7DA",
    marginTop: 1,
  },
  busIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 14,
  },
  backLinkText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11.5,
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
  },
  continueButton: {
    width: 176,
  },
});
