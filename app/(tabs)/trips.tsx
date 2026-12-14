import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LarayaLogo } from "@/components/brand/logo";
import { UpcomingTripCard } from "@/components/home/upcoming-trip-card";
import { AppButton } from "@/components/ui/app-button";
import { Chip, type ChipTone } from "@/components/ui/chip";
import { Brand, Fonts, MAX_WIDTH } from "@/constants/brand";
import { useBooking } from "@/context/booking-context";
import { formatLongDate, formatMoney, formatSeats } from "@/lib/booking/format";
import type { ReservationStatus } from "@/types/booking";

const STATUS_TONE: Record<ReservationStatus, ChipTone> = {
  Confirmada: "success",
  Completada: "info",
  Cancelada: "danger",
};

export default function TripsScreen() {
  const insets = useSafeAreaInsets();
  const { reservations } = useBooking();

  const { upcoming, history } = useMemo(() => {
    const sorted = [...reservations].sort((a, b) =>
      `${b.trip.date}${b.trip.departure}`.localeCompare(`${a.trip.date}${a.trip.departure}`),
    );
    const next = sorted
      .filter((reservation) => reservation.status === "Confirmada")
      .sort((a, b) =>
        `${a.trip.date}${a.trip.departure}`.localeCompare(`${b.trip.date}${b.trip.departure}`),
      )[0];
    return {
      upcoming: next,
      history: sorted.filter((reservation) => reservation.id !== next?.id),
    };
  }, [reservations]);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient colors={["#0C2442", Brand.navy]} style={styles.header}>
        <View style={[styles.headerInner, { paddingTop: insets.top + 10 }]}>
          <View style={styles.headerRow}>
            <LarayaLogo size="md" tone="light" />
            <View style={styles.countPill}>
              <Ionicons name="ticket-outline" size={13} color={Brand.orangeLight} />
              <Text style={styles.countText}>
                {reservations.length} {reservations.length === 1 ? "viaje" : "viajes"}
              </Text>
            </View>
          </View>
          <Text style={styles.title}>Mis viajes</Text>
          <Text style={styles.subtitle}>Tus próximas salidas y el historial de tus boletos.</Text>
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
      >
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Próximo viaje</Text>
          {upcoming ? (
            <UpcomingTripCard
              reservation={upcoming}
              onPress={() =>
                router.push({ pathname: "/booking/ticket/[id]", params: { id: upcoming.id } })
              }
            />
          ) : (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons name="map-outline" size={24} color={Brand.orange} />
              </View>
              <Text style={styles.emptyTitle}>No tienes viajes próximos</Text>
              <Text style={styles.emptyText}>
                Cuando reserves un boleto, aparecerá aquí con su código QR.
              </Text>
              <AppButton
                label="Buscar un viaje"
                size="sm"
                onPress={() => router.push("/(tabs)")}
                style={styles.emptyButton}
              />
            </View>
          )}

          <View style={styles.historyHeader}>
            <Text style={styles.sectionTitle}>Historial</Text>
            <Text style={styles.historyCount}>
              {history.length} {history.length === 1 ? "reserva" : "reservas"}
            </Text>
          </View>

          {history.length === 0 ? (
            <Text style={styles.emptyHistory}>Aún no hay reservas anteriores.</Text>
          ) : (
            <View style={styles.list}>
              {history.map((reservation) => (
                <Pressable
                  key={reservation.id}
                  onPress={() =>
                    router.push({ pathname: "/booking/ticket/[id]", params: { id: reservation.id } })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Boleto ${reservation.code}, ${reservation.trip.origin} a ${reservation.trip.destination}`}
                  style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.cardIcon}>
                      <Ionicons name="bus-outline" size={18} color={Brand.orangeDark} />
                    </View>
                    <View style={styles.cardText}>
                      <Text style={styles.cardRoute}>
                        {reservation.trip.origin} → {reservation.trip.destination}
                      </Text>
                      <Text style={styles.cardMeta}>
                        {formatLongDate(reservation.trip.date)} · {reservation.trip.departure}
                      </Text>
                    </View>
                    <Chip label={reservation.status} tone={STATUS_TONE[reservation.status]} />
                  </View>
                  <View style={styles.cardBottom}>
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardInfoText}>
                        Asiento {formatSeats(reservation.seats)} · {reservation.code}
                      </Text>
                    </View>
                    <Text style={styles.cardTotal}>{formatMoney(reservation.total)}</Text>
                    <Ionicons name="chevron-forward" size={16} color={Brand.muted} />
                  </View>
                </Pressable>
              ))}
            </View>
          )}

          <AppButton
            label="Planear un nuevo viaje"
            variant="dark"
            onPress={() => router.push("/(tabs)")}
            icon={<Ionicons name="search" size={17} color={Brand.white} />}
            style={styles.planButton}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  header: {
    paddingBottom: 22,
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
  },
  countPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  countText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10.5,
    color: "#D6DFEC",
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 30,
    color: Brand.white,
    letterSpacing: -0.7,
    marginTop: 18,
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 12.5,
    color: "#B9C7DA",
    marginTop: 3,
  },
  content: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontFamily: Fonts.headingBold,
    fontSize: 18,
    color: Brand.navy,
    letterSpacing: -0.2,
  },
  empty: {
    backgroundColor: Brand.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Brand.line,
    padding: 22,
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 16,
    color: Brand.navy,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    lineHeight: 17,
    color: Brand.muted,
    textAlign: "center",
  },
  emptyButton: {
    marginTop: 10,
    width: 180,
  },
  historyHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginTop: 26,
    marginBottom: 10,
  },
  historyCount: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Brand.muted,
  },
  list: {
    gap: 10,
  },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Brand.line,
    padding: 14,
    gap: 12,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  cardIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  cardRoute: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13.5,
    color: Brand.navy,
  },
  cardMeta: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    color: Brand.muted,
  },
  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: Brand.line,
    paddingTop: 10,
  },
  cardInfo: {
    flex: 1,
  },
  cardInfoText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10.5,
    color: Brand.muted,
  },
  cardTotal: {
    fontFamily: Fonts.headingSemi,
    fontSize: 14,
    color: Brand.navy,
  },
  emptyHistory: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Brand.muted,
    paddingVertical: 10,
  },
  planButton: {
    marginTop: 22,
  },
});
