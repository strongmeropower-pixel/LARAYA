import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LiveDispatchInbox } from "@/components/admin/live-dispatch-inbox";
import { MetricCard } from "@/components/admin/metric-card";
import { OccupancyDonut } from "@/components/admin/occupancy-donut";
import { PaymentReconciliationCard } from "@/components/admin/payment-reconciliation-card";
import { SalesChart } from "@/components/admin/sales-chart";
import { LiveRouteMap } from "@/components/maps/live-route-map";
import { LarayaLogo } from "@/components/brand/logo";
import { AppButton } from "@/components/ui/app-button";
import { Chip } from "@/components/ui/chip";
import { Brand, Fonts, MAX_WIDTH, softShadow } from "@/constants/brand";
import { useAuth } from "@/context/auth-context";
import { useBooking } from "@/context/booking-context";
import { ADMIN_METRICS, RECENT_ACTIVITY, SALES_SERIES } from "@/data/seed";
import { formatMoney } from "@/lib/booking/format";
import type { VehicleStatus } from "@/types/booking";

const METRIC_ICONS = {
  revenue: "wallet-outline",
  bookings: "ticket-outline",
  passengers: "people-outline",
  occupancy: "speedometer-outline",
} as const;

const METRIC_TONES = {
  revenue: "orange",
  bookings: "navy",
  passengers: "success",
  occupancy: "info",
} as const;

const ACTIVITY_ICONS = {
  booking: { icon: "calendar-outline" as const, tone: Brand.orangeSoft, color: Brand.orangeDark },
  departure: { icon: "bus-outline" as const, tone: Brand.infoSoft, color: Brand.info },
  payment: { icon: "card-outline" as const, tone: Brand.successSoft, color: Brand.success },
  maintenance: { icon: "construct-outline" as const, tone: Brand.warningSoft, color: Brand.warning },
};

const STATUS_COLORS: Record<VehicleStatus, string> = {
  "En ruta": Brand.success,
  Disponible: Brand.info,
  "En mantenimiento": "#E0A02A",
};

export default function AdminDashboardScreen() {
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const { vehicles } = useBooking();

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const salesTotal = SALES_SERIES.reduce((sum, item) => sum + item.value, 0);
  const statusCounts = vehicles.reduce<Record<VehicleStatus, number>>(
    (acc, vehicle) => {
      acc[vehicle.status] += 1;
      return acc;
    },
    { "En ruta": 0, Disponible: 0, "En mantenimiento": 0 },
  );

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
        <LinearGradient colors={["#0C2442", Brand.navy]} style={styles.header}>
          <View style={[styles.headerInner, { paddingTop: insets.top + 10 }]}>
            <View style={styles.topRow}>
              <Pressable
                onPress={handleLogout}
                accessibilityRole="button"
                accessibilityLabel="Cerrar sesión"
                style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.7 }]}
              >
                <Ionicons name="log-out-outline" size={20} color={Brand.white} />
              </Pressable>
              <LarayaLogo size="sm" tone="light" />
              <View style={styles.adminAvatar}>
                <Text style={styles.adminAvatarText}>AD</Text>
              </View>
            </View>

            <View style={styles.titleRow}>
              <View style={styles.titleText}>
                <Text style={styles.eyebrow}>OPERACIONES</Text>
                <Text style={styles.title}>Panel Administrativo</Text>
                <Text style={styles.subtitle}>Resumen operativo de hoy</Text>
              </View>
              <Chip label="En vivo" tone="orange" dot />
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <LiveDispatchInbox />

          <View style={styles.metricsGrid}>
            {ADMIN_METRICS.map((metric) => (
              <MetricCard
                key={metric.id}
                icon={METRIC_ICONS[metric.id as keyof typeof METRIC_ICONS]}
                label={metric.label}
                value={metric.value}
                delta={metric.delta}
                tone={METRIC_TONES[metric.id as keyof typeof METRIC_TONES]}
              />
            ))}
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardTitle}>Ventas por periodo</Text>
                <Text style={styles.cardSub}>Enero - Junio</Text>
              </View>
              <View style={styles.totalPill}>
                <Text style={styles.totalPillLabel}>Total</Text>
                <Text style={styles.totalPillValue}>{formatMoney(salesTotal)}</Text>
              </View>
            </View>
            <SalesChart />
            <View style={styles.chartFooter}>
              <Ionicons name="trending-up" size={13} color={Brand.success} />
              <Text style={styles.chartFooterText}>+18% frente al semestre anterior</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardTitle}>Ocupación de flota</Text>
                <Text style={styles.cardSub}>Unidades activas en este momento</Text>
              </View>
              <Chip label={`${vehicles.length} unidades`} tone="neutral" />
            </View>
            <View style={styles.occupancyRow}>
              <OccupancyDonut percent={92} />
              <View style={styles.legend}>
                {(Object.keys(statusCounts) as VehicleStatus[]).map((status) => (
                  <View key={status} style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: STATUS_COLORS[status] }]} />
                    <Text style={styles.legendLabel}>{status}</Text>
                    <Text style={styles.legendValue}>{statusCounts[status]}</Text>
                  </View>
                ))}
                <View style={styles.legendDivider} />
                <Text style={styles.legendNote}>Rutas con 92% de asientos vendidos.</Text>
              </View>
            </View>
          </View>

          <LinearGradient
            colors={[Brand.navyMid, Brand.navy]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fleetCard}
          >
            <View style={styles.fleetGlow} />
            <View style={styles.fleetIcon}>
              <Ionicons name="bus" size={22} color={Brand.orange} />
            </View>
            <View style={styles.fleetText}>
              <Text style={styles.fleetTitle}>Gestión de flota</Text>
              <Text style={styles.fleetSub}>
                {statusCounts["En ruta"]} en ruta · {statusCounts.Disponible} disponibles ·{" "}
                {statusCounts["En mantenimiento"]} en mantenimiento
              </Text>
            </View>
            <Pressable
              onPress={() => router.push("/admin/fleet")}
              accessibilityRole="button"
              accessibilityLabel="Ver flota"
              style={({ pressed }) => [styles.fleetButton, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.fleetButtonText}>Ver flota</Text>
              <Ionicons name="arrow-forward" size={14} color={Brand.navy} />
            </Pressable>
          </LinearGradient>

          <LiveRouteMap
            mode="admin"
            units={vehicles.slice(0, 6).map((v, idx) => ({
              id: v.id,
              plate: v.plate,
              model: v.model,
              status: v.status,
              x: 48 + idx * 46,
              y: idx % 2 === 0 ? 52 + idx * 12 : 122 - idx * 10,
            }))}
          />

          <PaymentReconciliationCard />

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardTitle}>Actividad reciente</Text>
                <Text style={styles.cardSub}>Últimos movimientos del día</Text>
              </View>
              <Pressable
                onPress={() => router.push("/admin/fleet")}
                accessibilityRole="button"
                style={({ pressed }) => pressed && { opacity: 0.6 }}
              >
                <Text style={styles.link}>Ver todo</Text>
              </Pressable>
            </View>
            <View style={styles.activityList}>
              {RECENT_ACTIVITY.map((item, index) => {
                const meta = ACTIVITY_ICONS[item.type];
                return (
                  <View
                    key={item.id}
                    style={[styles.activityRow, index < RECENT_ACTIVITY.length - 1 && styles.activityBorder]}
                  >
                    <View style={[styles.activityIcon, { backgroundColor: meta.tone }]}>
                      <Ionicons name={meta.icon} size={16} color={meta.color} />
                    </View>
                    <View style={styles.activityText}>
                      <Text style={styles.activityTitle}>{item.title}</Text>
                      <Text style={styles.activityDetail}>{item.detail}</Text>
                    </View>
                    <Text style={styles.activityTime}>{item.time}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          <AppButton
            label="Cerrar sesión"
            variant="secondary"
            onPress={handleLogout}
            icon={<Ionicons name="log-out-outline" size={16} color={Brand.navy} />}
            style={styles.backButton}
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
    paddingBottom: 26,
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
    minHeight: 38,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  adminAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Brand.orange,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.18)",
  },
  adminAvatarText: {
    fontFamily: Fonts.headingBold,
    fontSize: 12,
    color: Brand.navy,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 18,
  },
  titleText: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    fontFamily: Fonts.bodySemi,
    fontSize: 9,
    letterSpacing: 2,
    color: Brand.orangeLight,
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 26,
    color: Brand.white,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 11.5,
    color: "#B9C7DA",
  },
  content: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 18,
    gap: 14,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  card: {
    backgroundColor: Brand.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Brand.line,
    padding: 15,
    ...softShadow,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 6,
  },
  cardTitle: {
    fontFamily: Fonts.headingBold,
    fontSize: 15,
    color: Brand.navy,
  },
  cardSub: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    color: Brand.muted,
    marginTop: 1,
  },
  totalPill: {
    backgroundColor: Brand.navy,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
    alignItems: "flex-end",
  },
  totalPillLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 8,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: "#A9B9CE",
  },
  totalPillValue: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Brand.white,
  },
  chartFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderTopWidth: 1,
    borderTopColor: Brand.line,
    paddingTop: 9,
    marginTop: 2,
  },
  chartFooterText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10.5,
    color: "#0F7A55",
  },
  occupancyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 8,
  },
  legend: {
    flex: 1,
    gap: 7,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendLabel: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 10.5,
    color: Brand.muted,
  },
  legendValue: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
    color: Brand.navy,
  },
  legendDivider: {
    height: 1,
    backgroundColor: Brand.line,
    marginVertical: 2,
  },
  legendNote: {
    fontFamily: Fonts.body,
    fontSize: 9.5,
    lineHeight: 14,
    color: Brand.muted,
  },
  fleetCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    borderRadius: 18,
    padding: 14,
    overflow: "hidden",
  },
  fleetGlow: {
    position: "absolute",
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(245,130,32,0.16)",
    right: -26,
    top: -40,
  },
  fleetIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(245,130,32,0.14)",
    borderWidth: 1,
    borderColor: "rgba(245,130,32,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  fleetText: {
    flex: 1,
    gap: 2,
  },
  fleetTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 13.5,
    color: Brand.white,
  },
  fleetSub: {
    fontFamily: Fonts.body,
    fontSize: 9,
    lineHeight: 13,
    color: "#B9C7DA",
  },
  fleetButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Brand.orange,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  fleetButtonText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 10.5,
    color: Brand.navy,
  },
  link: {
    fontFamily: Fonts.bodySemi,
    fontSize: 10.5,
    color: Brand.orangeDark,
  },
  activityList: {
    marginTop: 4,
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 9,
  },
  activityBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Brand.line,
  },
  activityIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  activityText: {
    flex: 1,
    gap: 1,
  },
  activityTitle: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11.5,
    color: Brand.navy,
  },
  activityDetail: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Brand.muted,
  },
  activityTime: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9.5,
    color: Brand.muted,
  },
  backButton: {
    marginTop: 2,
  },
});
