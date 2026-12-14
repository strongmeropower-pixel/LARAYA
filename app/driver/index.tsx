import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LarayaLogo } from "@/components/brand/logo";
import { LiveRouteMap } from "@/components/maps/live-route-map";
import { Chip } from "@/components/ui/chip";
import { Brand, Fonts, MAX_WIDTH } from "@/constants/brand";
import { useAuth } from "@/context/auth-context";
import { useBooking } from "@/context/booking-context";
import { formatDayMonth, formatLongDate } from "@/lib/booking/format";
import { AssignedTrip } from "@/types/booking";

export default function DriverAgendaScreen() {
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const { assignedTrips, updateTripStatus, acceptDriverTrip } = useBooking();

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const pendingAcceptance = assignedTrips.filter(t => t.status === "Pendiente de aceptar");
  const activeTrips = assignedTrips.filter(
    t => t.status !== "Finalizado" && t.status !== "Cancelado" && t.status !== "Pendiente de aceptar"
  );
  const completedTrips = assignedTrips.filter(t => t.status === "Finalizado");
  const primaryTrip = activeTrips[0];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient colors={["#0C2442", Brand.navy]} style={styles.header}>
        <View style={[styles.headerInner, { paddingTop: insets.top + 10 }]}>
          <View style={styles.topRow}>
            <Pressable
              onPress={handleLogout}
              accessibilityRole="button"
              accessibilityLabel="Cerrar sesión"
              style={styles.backButton}
            >
              <Ionicons name="log-out-outline" size={20} color={Brand.white} />
            </Pressable>
            <LarayaLogo size="sm" tone="light" />
            <View style={{ width: 40 }} />
          </View>
          <View style={styles.driverInfo}>
            <Text style={styles.greeting}>Panel del Chofer</Text>
            <Text style={styles.driverName}>Luis Rodríguez</Text>
            <View style={styles.licenseBadge}>
              <Ionicons name="card-outline" size={12} color={Brand.orangeLight} />
              <Text style={styles.licenseText}>Licencia 5ta · V-12.345.678</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {pendingAcceptance.map((req) => (
            <View key={req.id} style={styles.incomingCard}>
              <View style={styles.incomingTop}>
                <View style={styles.incomingBadge}>
                  <Ionicons name="notifications-outline" size={14} color={Brand.navy} />
                  <Text style={styles.incomingBadgeText}>NUEVO SERVICIO DE DESPACHO</Text>
                </View>
                <Text style={styles.incomingPax}>{req.passengersCount} pax</Text>
              </View>
              <Text style={styles.incomingRoute}>
                {req.trip.origin} → {req.trip.destination}
              </Text>
              <Text style={styles.incomingMeta}>
                {formatLongDate(req.trip.date)} · {req.trip.departure} · {req.vehicle.plate} ({req.vehicle.model})
              </Text>
              <Pressable
                onPress={() => acceptDriverTrip(req.id)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.acceptBtn, pressed && { opacity: 0.88 }]}
              >
                <Ionicons name="checkmark-circle" size={20} color={Brand.navy} />
                <Text style={styles.acceptBtnText}>Aceptar servicio y abrir mapa</Text>
              </Pressable>
            </View>
          ))}

          {primaryTrip && (
            <View style={{ marginBottom: 18 }}>
              <LiveRouteMap
                mode="driver"
                origin={primaryTrip.trip.origin}
                destination={primaryTrip.trip.destination}
                vehicleLabel={`${primaryTrip.vehicle.plate} · ${primaryTrip.vehicle.model}`}
                isLive={primaryTrip.status === "En progreso"}
                isCompleted={primaryTrip.status === "Finalizado"}
                onStartTrip={() => updateTripStatus(primaryTrip.id, "En progreso")}
                onFinishTrip={() => updateTripStatus(primaryTrip.id, "Finalizado")}
              />
            </View>
          )}

          <Text style={styles.sectionTitle}>Agenda de Viajes</Text>
          
          {activeTrips.length > 0 ? (
            activeTrips.map((trip) => (
              <TripAgendaCard key={trip.id} assignedTrip={trip} />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color={Brand.line} />
              <Text style={styles.emptyText}>No tienes viajes asignados para hoy.</Text>
            </View>
          )}

          {completedTrips.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Historial Reciente</Text>
              {completedTrips.map((trip) => (
                <TripAgendaCard key={trip.id} assignedTrip={trip} isCompleted />
              ))}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function TripAgendaCard({ assignedTrip, isCompleted }: { assignedTrip: AssignedTrip; isCompleted?: boolean }) {
  const { trip, vehicle, status, passengersCount } = assignedTrip;
  
  const getStatusColor = () => {
    switch (status) {
      case "Asignado": return Brand.muted;
      case "Checklist": return Brand.orange;
      case "En progreso": return Brand.success;
      case "Finalizado": return Brand.navy;
      default: return Brand.muted;
    }
  };

  return (
    <Pressable 
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.95 }]}
      onPress={() => router.push(`/driver/trip/${assignedTrip.id}`)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.dateBlock}>
          <Text style={styles.dateDay}>{formatDayMonth(trip.date).split(" ")[0]}</Text>
          <Text style={styles.dateMonth}>{formatDayMonth(trip.date).split(" ")[1]}</Text>
        </View>
        <View style={styles.tripMeta}>
          <Text style={styles.tripTime}>{trip.departure} · {trip.service}</Text>
          <Text style={styles.routeText}>{trip.origin} → {trip.destination}</Text>
        </View>
        <Chip 
          label={status} 
          tone={status === "En progreso" ? "success" : status === "Checklist" ? "orange" : "neutral"} 
        />
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.footerItem}>
          <Ionicons name="bus-outline" size={14} color={Brand.muted} />
          <Text style={styles.footerText}>{vehicle.plate} · {vehicle.model}</Text>
        </View>
        <View style={styles.footerItem}>
          <Ionicons name="people-outline" size={14} color={Brand.muted} />
          <Text style={styles.footerText}>{passengersCount} pasajeros</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  header: {
    paddingBottom: 24,
  },
  headerInner: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  driverInfo: {
    marginTop: 20,
  },
  greeting: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
  },
  driverName: {
    fontFamily: Fonts.headingBold,
    fontSize: 24,
    color: Brand.white,
    marginTop: 2,
  },
  licenseBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
    backgroundColor: "rgba(245,130,32,0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  licenseText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Brand.orangeLight,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  content: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 18,
    color: Brand.navy,
    marginBottom: 16,
  },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Brand.line,
    shadowColor: Brand.navy,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dateBlock: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Brand.background,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Brand.line,
  },
  dateDay: {
    fontFamily: Fonts.headingBold,
    fontSize: 16,
    color: Brand.navy,
    lineHeight: 18,
  },
  dateMonth: {
    fontFamily: Fonts.bodySemi,
    fontSize: 10,
    textTransform: "uppercase",
    color: Brand.orangeDark,
  },
  tripMeta: {
    flex: 1,
    gap: 2,
  },
  tripTime: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Brand.muted,
  },
  routeText: {
    fontFamily: Fonts.headingBold,
    fontSize: 15,
    color: Brand.navy,
  },
  cardFooter: {
    flexDirection: "row",
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Brand.line,
    gap: 16,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  footerText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Brand.muted,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Brand.muted,
    textAlign: "center",
  },
  incomingCard: {
    backgroundColor: Brand.navy,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: Brand.orange,
    gap: 8,
  },
  incomingTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  incomingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Brand.orange,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  incomingBadgeText: {
    color: Brand.navy,
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 0.4,
  },
  incomingPax: {
    color: Brand.orangeLight,
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
  },
  incomingRoute: {
    color: Brand.white,
    fontFamily: Fonts.headingBold,
    fontSize: 18,
  },
  incomingMeta: {
    color: "rgba(255,255,255,0.78)",
    fontFamily: Fonts.body,
    fontSize: 12,
  },
  acceptBtn: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Brand.orange,
    paddingVertical: 13,
    borderRadius: 14,
  },
  acceptBtnText: {
    color: Brand.navy,
    fontFamily: Fonts.headingBold,
    fontSize: 15,
  },
});
