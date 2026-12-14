import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { VehicleModal } from "@/components/admin/vehicle-modal";
import { LarayaLogo } from "@/components/brand/logo";
import { AppButton } from "@/components/ui/app-button";
import { Chip, type ChipTone } from "@/components/ui/chip";
import { Brand, Fonts, MAX_WIDTH, softShadow } from "@/constants/brand";
import { useBooking } from "@/context/booking-context";
import { SEED_DRIVERS, SEED_MAINTENANCE } from "@/data/seed";
import { formatShortDate } from "@/lib/booking/format";
import type {
  MaintenanceStatus,
  Vehicle,
  VehicleStatus,
} from "@/types/booking";

type TabId = "vehicles" | "drivers" | "maintenance";

const VEHICLE_TONES: Record<VehicleStatus, ChipTone> = {
  "En ruta": "success",
  Disponible: "info",
  "En mantenimiento": "warning",
};

const MAINTENANCE_TONES: Record<MaintenanceStatus, ChipTone> = {
  Programado: "info",
  "En taller": "warning",
  Completado: "success",
};

export default function FleetScreen() {
  const insets = useSafeAreaInsets();
  const { vehicles, addVehicle, updateVehicle } = useBooking();
  const [tab, setTab] = useState<TabId>("vehicles");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [message]);

  const enRuta = vehicles.filter((vehicle) => vehicle.status === "En ruta").length;
  const disponibles = vehicles.filter((vehicle) => vehicle.status === "Disponible").length;
  const enTaller = vehicles.filter((vehicle) => vehicle.status === "En mantenimiento").length;

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (vehicle: Vehicle) => {
    setEditing(vehicle);
    setModalOpen(true);
  };

  const handleSubmit = (data: Omit<Vehicle, "id">) => {
    if (editing) {
      updateVehicle({ ...editing, ...data });
      setMessage(`Unidad ${data.plate} actualizada correctamente.`);
    } else {
      addVehicle(data);
      setMessage(`Unidad ${data.plate} registrada correctamente.`);
    }
  };

  const tabs: { id: TabId; label: string; count: number }[] = [
    { id: "vehicles", label: "Vehículos", count: vehicles.length },
    { id: "drivers", label: "Conductores", count: SEED_DRIVERS.length },
    { id: "maintenance", label: "Mantenimiento", count: SEED_MAINTENANCE.length },
  ];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
        <LinearGradient colors={["#0C2442", Brand.navy]} style={styles.header}>
          <View style={[styles.headerInner, { paddingTop: insets.top + 10 }]}>
            <View style={styles.topRow}>
              <Pressable
                onPress={() => (router.canGoBack() ? router.back() : router.replace("/admin"))}
                accessibilityRole="button"
                accessibilityLabel="Volver"
                style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.7 }]}
              >
                <Ionicons name="chevron-back" size={20} color={Brand.white} />
              </Pressable>
              <LarayaLogo size="sm" tone="light" />
              <View style={styles.iconButton} />
            </View>
            <View style={styles.titleRow}>
              <View style={styles.titleText}>
                <Text style={styles.eyebrow}>ADMINISTRACIÓN</Text>
                <Text style={styles.title}>Gestión de flota</Text>
                <Text style={styles.subtitle}>
                  {vehicles.length} unidades · {SEED_DRIVERS.length} conductores
                </Text>
              </View>
              <AppButton
                label="Registrar"
                size="sm"
                onPress={openCreate}
                icon={<Ionicons name="add" size={16} color={Brand.navy} />}
              />
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{vehicles.length}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: Brand.success }]}>{enRuta}</Text>
              <Text style={styles.statLabel}>En ruta</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: Brand.info }]}>{disponibles}</Text>
              <Text style={styles.statLabel}>Disponibles</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: Brand.warning }]}>{enTaller}</Text>
              <Text style={styles.statLabel}>En taller</Text>
            </View>
          </View>

          {message ? (
            <View style={styles.toast}>
              <Ionicons name="checkmark-circle" size={16} color={Brand.success} />
              <Text style={styles.toastText}>{message}</Text>
            </View>
          ) : null}

          <View style={styles.tabs}>
            {tabs.map((item) => {
              const active = tab === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setTab(item.id)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={({ pressed }) => [
                    styles.tab,
                    active && styles.tabActive,
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                    {item.label}
                  </Text>
                  <View style={[styles.tabCount, active && styles.tabCountActive]}>
                    <Text style={[styles.tabCountText, active && styles.tabCountTextActive]}>
                      {item.count}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {tab === "vehicles" ? (
            <View style={styles.list}>
              {vehicles.map((vehicle) => (
                <View key={vehicle.id} style={styles.vehicleCard}>
                  <View style={styles.vehicleTop}>
                    <View style={styles.plate}>
                      <Text style={styles.plateText}>{vehicle.plate}</Text>
                    </View>
                    <View style={styles.vehicleInfo}>
                      <Text style={styles.vehicleModel}>{vehicle.model}</Text>
                      <Text style={styles.vehicleMeta}>
                        {vehicle.type} · {vehicle.capacity} asientos · Unidad Laraya
                      </Text>
                    </View>
                    <Chip label={vehicle.status} tone={VEHICLE_TONES[vehicle.status]} dot />
                  </View>
                  <View style={styles.vehicleBottom}>
                    <View style={styles.vehicleDetail}>
                      <Ionicons name="shield-checkmark-outline" size={14} color={Brand.muted} />
                      <Text style={styles.vehicleDetailText}>Documentación al día</Text>
                    </View>
                    <Pressable
                      onPress={() => openEdit(vehicle)}
                      accessibilityRole="button"
                      accessibilityLabel={`Editar ${vehicle.plate}`}
                      style={({ pressed }) => [styles.editButton, pressed && { opacity: 0.7 }]}
                    >
                      <Ionicons name="create-outline" size={14} color={Brand.orangeDark} />
                      <Text style={styles.editText}>Editar</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {tab === "drivers" ? (
            <View style={styles.list}>
              {SEED_DRIVERS.map((driver) => (
                <View key={driver.id} style={styles.driverCard}>
                  <View style={styles.driverAvatar}>
                    <Text style={styles.driverInitials}>
                      {driver.name
                        .split(" ")
                        .map((part) => part.charAt(0))
                        .slice(0, 2)
                        .join("")}
                    </Text>
                  </View>
                  <View style={styles.driverInfo}>
                    <Text style={styles.driverName}>{driver.name}</Text>
                    <Text style={styles.driverMeta}>Licencia {driver.license}</Text>
                    <Text style={styles.driverPhone}>{driver.phone}</Text>
                  </View>
                  <View style={styles.driverRight}>
                    <Chip
                      label={driver.status}
                      tone={driver.status === "Activo" ? "success" : "warning"}
                      dot
                    />
                    <Pressable
                      onPress={() => Linking.openURL(`tel:${driver.phone.replace(/[^+\d]/g, "")}`)}
                      accessibilityRole="button"
                      accessibilityLabel={`Llamar a ${driver.name}`}
                      style={({ pressed }) => [styles.callButton, pressed && { opacity: 0.7 }]}
                    >
                      <Ionicons name="call-outline" size={15} color={Brand.orangeDark} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {tab === "maintenance" ? (
            <View style={styles.list}>
              {SEED_MAINTENANCE.map((record) => (
                <View key={record.id} style={styles.maintenanceCard}>
                  <View style={styles.maintenanceIcon}>
                    <Ionicons name="construct-outline" size={18} color={Brand.orangeDark} />
                  </View>
                  <View style={styles.maintenanceInfo}>
                    <Text style={styles.maintenanceType}>{record.type}</Text>
                    <Text style={styles.maintenanceMeta}>
                      {record.plate} · {record.model}
                    </Text>
                    <Text style={styles.maintenanceDate}>
                      {formatShortDate(record.date)}
                    </Text>
                  </View>
                  <Chip label={record.status} tone={MAINTENANCE_TONES[record.status]} dot />
                </View>
              ))}
              <View style={styles.maintenanceNote}>
                <Ionicons name="information-circle-outline" size={16} color={Brand.info} />
                <Text style={styles.maintenanceNoteText}>
                  Los servicios se programan automáticamente cada 10.000 km o 60 días.
                </Text>
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <VehicleModal
        visible={modalOpen}
        vehicle={editing}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />
    </View>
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
    paddingTop: 16,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: Brand.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.line,
    paddingVertical: 12,
    ...softShadow,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    gap: 1,
  },
  statValue: {
    fontFamily: Fonts.headingBold,
    fontSize: 19,
    color: Brand.navy,
  },
  statLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9.5,
    color: Brand.muted,
  },
  statDivider: {
    width: 1,
    height: 26,
    backgroundColor: Brand.line,
    alignSelf: "center",
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: Brand.successSoft,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginTop: 10,
  },
  toastText: {
    flex: 1,
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: "#0F7A55",
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#EAEEF4",
    borderRadius: 14,
    padding: 4,
    marginTop: 14,
    gap: 3,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 9,
    borderRadius: 11,
  },
  tabActive: {
    backgroundColor: Brand.navy,
  },
  tabLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10.5,
    color: Brand.inkSoft,
  },
  tabLabelActive: {
    color: Brand.white,
    fontFamily: Fonts.bodySemi,
  },
  tabCount: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#D8DFE9",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  tabCountActive: {
    backgroundColor: Brand.orange,
  },
  tabCountText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 9,
    color: Brand.inkSoft,
  },
  tabCountTextActive: {
    color: Brand.navy,
  },
  list: {
    marginTop: 14,
    gap: 10,
  },
  vehicleCard: {
    backgroundColor: Brand.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.line,
    padding: 13,
    gap: 10,
  },
  vehicleTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  plate: {
    backgroundColor: Brand.navy,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: Brand.orange,
  },
  plateText: {
    fontFamily: Fonts.headingSemi,
    fontSize: 11.5,
    color: Brand.white,
    letterSpacing: 0.4,
  },
  vehicleInfo: {
    flex: 1,
    gap: 1,
  },
  vehicleModel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Brand.navy,
  },
  vehicleMeta: {
    fontFamily: Fonts.body,
    fontSize: 9.5,
    color: Brand.muted,
  },
  vehicleBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: Brand.line,
    paddingTop: 8,
  },
  vehicleDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  vehicleDetailText: {
    fontFamily: Fonts.body,
    fontSize: 9.5,
    color: Brand.muted,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Brand.orangeSoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  editText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 10,
    color: Brand.orangeDark,
  },
  driverCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    backgroundColor: Brand.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.line,
    padding: 13,
  },
  driverAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Brand.navy,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Brand.orangeSoft,
  },
  driverInitials: {
    fontFamily: Fonts.headingSemi,
    fontSize: 13,
    color: Brand.white,
  },
  driverInfo: {
    flex: 1,
    gap: 1,
  },
  driverName: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Brand.navy,
  },
  driverMeta: {
    fontFamily: Fonts.body,
    fontSize: 9.5,
    color: Brand.muted,
  },
  driverPhone: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    color: Brand.inkSoft,
    marginTop: 1,
  },
  driverRight: {
    alignItems: "flex-end",
    gap: 7,
  },
  callButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  maintenanceCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    backgroundColor: Brand.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.line,
    padding: 13,
  },
  maintenanceIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  maintenanceInfo: {
    flex: 1,
    gap: 1,
  },
  maintenanceType: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12.5,
    color: Brand.navy,
  },
  maintenanceMeta: {
    fontFamily: Fonts.body,
    fontSize: 9.5,
    color: Brand.muted,
  },
  maintenanceDate: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    color: Brand.orangeDark,
    marginTop: 1,
  },
  maintenanceNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    backgroundColor: Brand.infoSoft,
    borderRadius: 12,
    padding: 12,
  },
  maintenanceNoteText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: "#2455A8",
  },
});
