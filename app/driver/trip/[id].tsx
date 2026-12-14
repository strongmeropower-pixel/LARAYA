import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState, useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LiveRouteMap } from "@/components/maps/live-route-map";
import { AppButton } from "@/components/ui/app-button";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { TextField } from "@/components/ui/text-field";
import { Brand, Fonts, MAX_WIDTH } from "@/constants/brand";
import { useBooking } from "@/context/booking-context";
import { formatMoney, formatLongDate } from "@/lib/booking/format";

export default function DriverTripDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { assignedTrips, updateTripStatus, addTripExpense } = useBooking();

  const assignedTrip = useMemo(() => assignedTrips.find((t) => t.id === id), [assignedTrips, id]);
  
  const [expenseModal, setExpenseModal] = useState(false);
  const [checklistModal, setChecklistModal] = useState(false);
  
  const [expenseForm, setExpenseForm] = useState({ category: "", amount: "", detail: "" });
  const [checks, setChecks] = useState({
    tires: false,
    fluids: false,
    lights: false,
    cleaning: false,
    documents: false,
  });

  if (!assignedTrip) return null;

  const { trip, vehicle, status, expenses = [] } = assignedTrip;

  const handleStartChecklist = () => {
    setChecklistModal(true);
  };

  const handleCompleteChecklist = () => {
    const allChecked = Object.values(checks).every(v => v);
    if (!allChecked) {
      Alert.alert("Checklist incompleto", "Por favor verifica todos los puntos antes de continuar.");
      return;
    }
    updateTripStatus(assignedTrip.id, "Checklist");
    setChecklistModal(false);
  };

  const handleStartTrip = () => {
    updateTripStatus(assignedTrip.id, "En progreso");
  };

  const handleFinishTrip = () => {
    if (Platform.OS === "web") {
      updateTripStatus(assignedTrip.id, "Finalizado");
      return;
    }
    Alert.alert(
      "Finalizar viaje",
      "¿Estás seguro de que deseas finalizar el viaje y cerrar el registro de gastos?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Finalizar", 
          onPress: () => updateTripStatus(assignedTrip.id, "Finalizado") 
        },
      ]
    );
  };

  const handleAddExpense = () => {
    if (!expenseForm.category || !expenseForm.amount) return;
    addTripExpense(assignedTrip.id, {
      category: expenseForm.category,
      amount: parseFloat(expenseForm.amount),
      detail: expenseForm.detail,
    });
    setExpenseForm({ category: "", amount: "", detail: "" });
    setExpenseModal(false);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient colors={["#0C2442", Brand.navy]} style={styles.header}>
        <View style={[styles.headerInner, { paddingTop: insets.top + 10 }]}>
          <View style={styles.topRow}>
            <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/driver"))} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color={Brand.white} />
            </Pressable>
            <Text style={styles.headerTitle}>Detalle del Viaje</Text>
            <View style={{ width: 40 }} />
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <LiveRouteMap
            mode="driver"
            origin={trip.origin}
            destination={trip.destination}
            vehicleLabel={`${vehicle.plate} · ${vehicle.model}`}
            isLive={status === "En progreso"}
            isCompleted={status === "Finalizado"}
            onStartTrip={handleStartTrip}
            onFinishTrip={handleFinishTrip}
          />

          <View style={styles.tripCard}>
            <Text style={styles.cardEyebrow}>{formatLongDate(trip.date)}</Text>
            <Text style={styles.cardRoute}>{trip.origin} → {trip.destination}</Text>
            <View style={styles.cardMeta}>
              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={14} color={Brand.muted} />
                <Text style={styles.metaText}>{trip.departure} - {trip.arrival}</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="bus-outline" size={14} color={Brand.muted} />
                <Text style={styles.metaText}>{vehicle.plate} · {vehicle.model}</Text>
              </View>
            </View>
          </View>

          <View style={styles.statusSection}>
            <Text style={styles.sectionTitle}>Estado del Viaje</Text>
            <View style={styles.statusFlow}>
              <StatusStep 
                label="Asignado" 
                active={true} 
                completed={status !== "Asignado"} 
              />
              <View style={[styles.flowLine, status !== "Asignado" && styles.flowLineActive]} />
              <StatusStep 
                label="Checklist" 
                active={status === "Checklist"} 
                completed={status === "En progreso" || status === "Finalizado"} 
              />
              <View style={[styles.flowLine, (status === "En progreso" || status === "Finalizado") && styles.flowLineActive]} />
              <StatusStep 
                label="En ruta" 
                active={status === "En progreso"} 
                completed={status === "Finalizado"} 
              />
            </View>
          </View>

          {status === "Asignado" && (
            <View style={styles.actionBox}>
              <Ionicons name="clipboard-outline" size={32} color={Brand.orange} />
              <Text style={styles.actionTitle}>Checklist Obligatorio</Text>
              <Text style={styles.actionSub}>Verifica el estado de la unidad antes de iniciar.</Text>
              <AppButton 
                label="Iniciar Verificación" 
                onPress={handleStartChecklist} 
                style={styles.actionBtn}
              />
            </View>
          )}

          {status === "Checklist" && (
            <View style={styles.actionBox}>
              <Ionicons name="play-circle-outline" size={32} color={Brand.success} />
              <Text style={styles.actionTitle}>Listo para Salida</Text>
              <Text style={styles.actionSub}>Checklist completado. Inicia el viaje para transmitir GPS.</Text>
              <AppButton 
                label="Iniciar Viaje" 
                onPress={handleStartTrip} 
                style={styles.actionBtn}
              />
            </View>
          )}

          {status === "En progreso" && (
            <View style={styles.gpsBox}>
              <View style={styles.gpsHeader}>
                <View style={styles.gpsDot} />
                <Text style={styles.gpsStatus}>Transmitiendo GPS en vivo</Text>
              </View>
              <Text style={styles.gpsMeta}>Ubicación: Troncal 6, Zulia</Text>
              <AppButton 
                label="Finalizar Viaje" 
                variant="secondary"
                onPress={handleFinishTrip} 
                style={styles.actionBtn}
              />
            </View>
          )}

          <View style={styles.expensesSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Gastos de Ruta</Text>
              <Pressable onPress={() => setExpenseModal(true)}>
                <Text style={styles.addText}>+ Añadir</Text>
              </Pressable>
            </View>

            {expenses.length > 0 ? (
              expenses.map((exp) => (
                <View key={exp.id} style={styles.expenseRow}>
                  <View style={styles.expenseInfo}>
                    <Text style={styles.expenseCategory}>{exp.category}</Text>
                    <Text style={styles.expenseDetail}>{exp.detail} · {exp.time}</Text>
                  </View>
                  <Text style={styles.expenseAmount}>{formatMoney(exp.amount)}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyExpenses}>No hay gastos registrados.</Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Checklist Modal */}
      <BottomSheet
        visible={checklistModal}
        title="Checklist de Salida"
        subtitle="Verificación de seguridad de la unidad"
        onClose={() => setChecklistModal(false)}
      >
        <CheckItem 
          label="Cauchos y presión de aire" 
          checked={checks.tires} 
          onToggle={() => setChecks({...checks, tires: !checks.tires})} 
        />
        <CheckItem 
          label="Niveles de aceite y refrigerante" 
          checked={checks.fluids} 
          onToggle={() => setChecks({...checks, fluids: !checks.fluids})} 
        />
        <CheckItem 
          label="Luces y sistema eléctrico" 
          checked={checks.lights} 
          onToggle={() => setChecks({...checks, lights: !checks.lights})} 
        />
        <CheckItem 
          label="Limpieza interior y A/C" 
          checked={checks.cleaning} 
          onToggle={() => setChecks({...checks, cleaning: !checks.cleaning})} 
        />
        <CheckItem 
          label="Documentos y permisos de ruta" 
          checked={checks.documents} 
          onToggle={() => setChecks({...checks, documents: !checks.documents})} 
        />
        <AppButton 
          label="Completar Verificación" 
          onPress={handleCompleteChecklist} 
          style={{ marginTop: 20 }}
        />
      </BottomSheet>

      {/* Expense Modal */}
      <BottomSheet
        visible={expenseModal}
        title="Registrar Gasto"
        subtitle="Viáticos, combustible o peajes"
        onClose={() => setExpenseModal(false)}
      >
        <TextField 
          icon="pricetag-outline"
          label="Categoría" 
          placeholder="Ej. Combustible, Peaje" 
          value={expenseForm.category}
          onChangeText={(t) => setExpenseForm({...expenseForm, category: t})}
        />
        <TextField 
          icon="cash-outline"
          label="Monto (USD)" 
          placeholder="0.00" 
          keyboardType="decimal-pad"
          value={expenseForm.amount}
          onChangeText={(t) => setExpenseForm({...expenseForm, amount: t})}
        />
        <TextField 
          icon="document-text-outline"
          label="Detalle / Observación" 
          placeholder="Opcional" 
          value={expenseForm.detail}
          onChangeText={(t) => setExpenseForm({...expenseForm, detail: t})}
        />
        <AppButton 
          label="Guardar Gasto" 
          onPress={handleAddExpense} 
          style={{ marginTop: 20 }}
        />
      </BottomSheet>
    </View>
  );
}

function StatusStep({ label, active, completed }: { label: string, active: boolean, completed: boolean }) {
  return (
    <View style={styles.step}>
      <View style={[
        styles.stepCircle, 
        active && styles.stepCircleActive,
        completed && styles.stepCircleCompleted
      ]}>
        {completed ? (
          <Ionicons name="checkmark" size={12} color={Brand.white} />
        ) : (
          <View style={[styles.stepDot, active && styles.stepDotActive]} />
        )}
      </View>
      <Text style={[styles.stepLabel, (active || completed) && styles.stepLabelActive]}>{label}</Text>
    </View>
  );
}

function CheckItem({ label, checked, onToggle }: { label: string, checked: boolean, onToggle: () => void }) {
  return (
    <Pressable style={styles.checkItem} onPress={onToggle}>
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked && <Ionicons name="checkmark" size={14} color={Brand.white} />}
      </View>
      <Text style={[styles.checkLabel, checked && styles.checkLabelChecked]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  header: {
    paddingBottom: 20,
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
  headerTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 16,
    color: Brand.white,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  content: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  tripCard: {
    backgroundColor: Brand.navy,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  cardEyebrow: {
    fontFamily: Fonts.bodySemi,
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: Brand.orangeLight,
    marginBottom: 6,
  },
  cardRoute: {
    fontFamily: Fonts.headingBold,
    fontSize: 22,
    color: Brand.white,
    marginBottom: 12,
  },
  cardMeta: {
    flexDirection: "row",
    gap: 16,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: "#B9C7DA",
  },
  statusSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 15,
    color: Brand.navy,
    marginBottom: 16,
  },
  statusFlow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  step: {
    alignItems: "center",
    gap: 8,
  },
  stepCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Brand.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Brand.white,
  },
  stepCircleActive: {
    borderColor: Brand.orange,
  },
  stepCircleCompleted: {
    borderColor: Brand.success,
    backgroundColor: Brand.success,
  },
  stepDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Brand.line,
  },
  stepDotActive: {
    backgroundColor: Brand.orange,
  },
  stepLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    color: Brand.muted,
  },
  stepLabelActive: {
    color: Brand.navy,
  },
  flowLine: {
    flex: 1,
    height: 2,
    backgroundColor: Brand.line,
    marginHorizontal: 4,
    marginTop: -18,
  },
  flowLineActive: {
    backgroundColor: Brand.success,
  },
  actionBox: {
    backgroundColor: Brand.white,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Brand.line,
    marginBottom: 24,
  },
  actionTitle: {
    fontFamily: Fonts.headingBold,
    fontSize: 18,
    color: Brand.navy,
    marginTop: 12,
  },
  actionSub: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Brand.muted,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 20,
  },
  actionBtn: {
    width: "100%",
  },
  gpsBox: {
    backgroundColor: "#F0F9F5",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#D1E9DD",
    marginBottom: 24,
  },
  gpsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  gpsDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Brand.success,
  },
  gpsStatus: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Brand.success,
  },
  gpsMeta: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Brand.navy,
    marginBottom: 16,
  },
  expensesSection: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  addText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Brand.orangeDark,
  },
  expenseRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Brand.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Brand.line,
  },
  expenseInfo: {
    gap: 2,
  },
  expenseCategory: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Brand.navy,
  },
  expenseDetail: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Brand.muted,
  },
  expenseAmount: {
    fontFamily: Fonts.headingBold,
    fontSize: 15,
    color: Brand.navy,
  },
  emptyExpenses: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Brand.muted,
    textAlign: "center",
    paddingVertical: 20,
  },
  checkItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Brand.line,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Brand.line,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: Brand.success,
    borderColor: Brand.success,
  },
  checkLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    color: Brand.navy,
  },
  checkLabelChecked: {
    color: Brand.muted,
    textDecorationLine: "line-through",
  },
});
