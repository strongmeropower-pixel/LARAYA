import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LarayaLogo } from "@/components/brand/logo";
import { AppButton } from "@/components/ui/app-button";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Chip } from "@/components/ui/chip";
import { Brand, Fonts, MAX_WIDTH } from "@/constants/brand";
import { useAuth } from "@/context/auth-context";
import { useBooking } from "@/context/booking-context";
import { DEMO_PASSENGER } from "@/data/seed";
import { formatDayMonth } from "@/lib/booking/format";

type SheetKind = "personal" | "payments" | "help" | null;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { reservations } = useBooking();
  const [notifications, setNotifications] = useState(true);
  const [sheet, setSheet] = useState<SheetKind>(null);

  const displayName = user?.name ?? DEMO_PASSENGER.fullName;
  const displayEmail = user?.email ?? DEMO_PASSENGER.email;
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const active = reservations.filter((reservation) => reservation.status === "Confirmada");
  const completed = reservations.filter((reservation) => reservation.status === "Completada");
  const nextTrip = active.sort((a, b) =>
    `${a.trip.date}${a.trip.departure}`.localeCompare(`${b.trip.date}${b.trip.departure}`),
  )[0];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <LinearGradient colors={["#0C2442", Brand.navy]} style={styles.header}>
          <View style={[styles.headerInner, { paddingTop: insets.top + 10 }]}>
            <View style={styles.topRow}>
              <LarayaLogo size="md" tone="light" />
              <Pressable
                onPress={() => setSheet("help")}
                accessibilityRole="button"
                accessibilityLabel="Ayuda"
                style={({ pressed }) => [styles.helpButton, pressed && { opacity: 0.7 }]}
              >
                <Ionicons name="help-circle-outline" size={20} color={Brand.white} />
              </Pressable>
            </View>

            <View style={styles.identity}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials || "JP"}</Text>
              </View>
              <View style={styles.identityText}>
                <Text style={styles.name}>{displayName}</Text>
                <Text style={styles.email}>{displayEmail}</Text>
                <Chip label="Pasajero frecuente" tone="orange" style={styles.memberChip} />
              </View>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.statsCard}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{active.length}</Text>
              <Text style={styles.statLabel}>
                {active.length === 1 ? "Reserva activa" : "Reservas activas"}
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{completed.length}</Text>
              <Text style={styles.statLabel}>
                {completed.length === 1 ? "Viaje realizado" : "Viajes realizados"}
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{nextTrip ? formatDayMonth(nextTrip.trip.date) : "—"}</Text>
              <Text style={styles.statLabel}>Próximo viaje</Text>
            </View>
          </View>

          <Text style={styles.sectionLabel}>Cuenta</Text>
          <View style={styles.group}>
            <SettingsRow
              icon="person-outline"
              label="Datos personales"
              value={DEMO_PASSENGER.documentId}
              onPress={() => setSheet("personal")}
            />
            <SettingsRow
              icon="card-outline"
              label="Métodos de pago"
              value="2 guardados"
              onPress={() => setSheet("payments")}
            />
            <SettingsRow
              icon="notifications-outline"
              label="Notificaciones"
              value="Ofertas y recordatorios"
              trailing={
                <Switch
                  value={notifications}
                  onValueChange={setNotifications}
                  trackColor={{ false: "#DDE3EC", true: Brand.orange }}
                  thumbColor={Brand.white}
                  ios_backgroundColor="#DDE3EC"
                />
              }
              last
            />
          </View>

          <Text style={styles.sectionLabel}>Sesión</Text>
          <View style={styles.group}>
            <SettingsRow
              icon="log-out-outline"
              label="Cerrar sesión"
              value="Cambiar de cuenta o módulo"
              onPress={handleLogout}
              last
            />
          </View>

          <Text style={styles.sectionLabel}>Soporte</Text>
          <View style={styles.group}>
            <SettingsRow
              icon="help-buoy-outline"
              label="Centro de ayuda"
              value="Preguntas frecuentes"
              onPress={() => setSheet("help")}
            />
            <SettingsRow
              icon="headset-outline"
              label="Atención 24/7"
              value="+58 266-555-1234"
              onPress={() => Linking.openURL("tel:+582665551234")}
            />
            <SettingsRow
              icon="language-outline"
              label="Idioma"
              value="Español (Venezuela)"
              last
            />
          </View>

          <View style={styles.version}>
            <LarayaLogo size="sm" tone="dark" />
            <Text style={styles.versionText}>Versión 1.0.0 · Hecho para viajar mejor.</Text>
          </View>
        </View>
      </ScrollView>

      <BottomSheet
        visible={sheet === "personal"}
        title="Datos personales"
        subtitle="Información registrada en tu cuenta"
        onClose={() => setSheet(null)}
      >
        <InfoRow icon="person-outline" label="Nombre completo" value={displayName} />
        <InfoRow icon="card-outline" label="Documento" value={DEMO_PASSENGER.documentId} />
        <InfoRow icon="call-outline" label="Teléfono / WhatsApp" value={DEMO_PASSENGER.phone} />
        <InfoRow icon="mail-outline" label="Correo" value={displayEmail} />
        <AppButton
          label="Editar datos"
          variant="secondary"
          onPress={() => setSheet(null)}
          style={styles.sheetButton}
        />
      </BottomSheet>

      <BottomSheet
        visible={sheet === "payments"}
        title="Métodos de pago"
        subtitle="Tarjetas y cuentas guardadas para tus reservas"
        onClose={() => setSheet(null)}
      >
        <View style={styles.paymentCard}>
          <LinearGradient
            colors={[Brand.navyMid, Brand.navy]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.paymentTop}>
            <Text style={styles.paymentBrand}>VISA</Text>
            <Ionicons name="wifi" size={18} color="#B9C7DA" style={styles.contactless} />
          </View>
          <Text style={styles.paymentNumber}>•••• •••• •••• 4242</Text>
          <View style={styles.paymentBottom}>
            <Text style={styles.paymentName}>JUAN PÉREZ GARCÍA</Text>
            <Text style={styles.paymentExpiry}>12/29</Text>
          </View>
        </View>
        <View style={styles.paymentRow}>
          <View style={styles.paymentIcon}>
            <Ionicons name="phone-portrait-outline" size={18} color={Brand.orangeDark} />
          </View>
          <View style={styles.paymentInfo}>
            <Text style={styles.paymentLabel}>Pago móvil · Banesco</Text>
            <Text style={styles.paymentMeta}>0412 123 4567 · V-12345678</Text>
          </View>
          <Chip label="Predeterminado" tone="success" />
        </View>
        <Text style={styles.paymentNote}>
          Los pagos de esta demo son simulados; no se realizan cargos reales.
        </Text>
      </BottomSheet>

      <BottomSheet
        visible={sheet === "help"}
        title="Centro de ayuda"
        subtitle="Respuestas rápidas para viajar tranquilo"
        onClose={() => setSheet(null)}
        scroll
      >
        <FaqItem
          question="¿Cómo recibo mi boleto?"
          answer="Al confirmar la reserva generamos un código QR y enviamos una copia a tu correo y WhatsApp. También queda en Mis viajes."
        />
        <FaqItem
          question="¿Puedo cambiar mi asiento?"
          answer="Sí. Antes de confirmar puedes elegir cualquier asiento disponible en ambos pisos del autobús."
        />
        <FaqItem
          question="¿Qué incluye la tarifa Premium?"
          answer="Asientos reclinables, WiFi a bordo, agua y entretenimiento durante el viaje."
        />
        <FaqItem
          question="¿Cuánto equipaje puedo llevar?"
          answer="Una maleta de 20 kg en bodega y un equipaje de mano de hasta 8 kg por pasajero."
        />
        <AppButton
          label="Llamar a atención 24/7"
          variant="dark"
          onPress={() => Linking.openURL("tel:+582665551234")}
          icon={<Ionicons name="call-outline" size={17} color={Brand.white} />}
          style={styles.sheetButton}
        />
      </BottomSheet>
    </View>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
  trailing,
  last = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  trailing?: React.ReactNode;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      style={({ pressed }) => [
        styles.row,
        !last && styles.rowBorder,
        pressed && onPress ? { backgroundColor: "#F8FAFD" } : null,
      ]}
    >
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={17} color={Brand.orangeDark} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      </View>
      {trailing ?? (onPress ? <Ionicons name="chevron-forward" size={16} color={Brand.muted} /> : null)}
    </Pressable>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={16} color={Brand.orangeDark} />
      </View>
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  return (
    <View style={styles.faq}>
      <Text style={styles.faqQuestion}>{question}</Text>
      <Text style={styles.faqAnswer}>{answer}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  header: {
    paddingBottom: 40,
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
  helpButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 22,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Brand.orange,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.18)",
  },
  avatarText: {
    fontFamily: Fonts.headingBold,
    fontSize: 24,
    color: Brand.navy,
  },
  identityText: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: Fonts.headingBold,
    fontSize: 21,
    color: Brand.white,
    letterSpacing: -0.4,
  },
  email: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: "#B9C7DA",
  },
  memberChip: {
    marginTop: 5,
    backgroundColor: "rgba(245,130,32,0.18)",
  },
  content: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
    marginTop: -24,
  },
  statsCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Brand.white,
    borderRadius: 18,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Brand.line,
    shadowColor: Brand.navy,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 4,
  },
  statValue: {
    fontFamily: Fonts.headingBold,
    fontSize: 18,
    color: Brand.navy,
  },
  statLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9,
    color: Brand.muted,
    textAlign: "center",
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Brand.line,
  },
  sectionLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: Brand.muted,
    marginTop: 22,
    marginBottom: 8,
  },
  group: {
    backgroundColor: Brand.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Brand.line,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 12,
    paddingHorizontal: 2,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Brand.line,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rowText: {
    flex: 1,
    gap: 1,
  },
  rowLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Brand.navy,
  },
  rowValue: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    color: Brand.muted,
  },
  adminCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 18,
    padding: 15,
    overflow: "hidden",
  },
  adminGlow: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(245,130,32,0.18)",
    right: -30,
    top: -50,
  },
  adminIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(245,130,32,0.14)",
    borderWidth: 1,
    borderColor: "rgba(245,130,32,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  adminText: {
    flex: 1,
    gap: 2,
  },
  adminTitle: {
    fontFamily: Fonts.headingSemi,
    fontSize: 14.5,
    color: Brand.white,
  },
  adminSub: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    color: "#B9C7DA",
  },
  adminArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Brand.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  version: {
    alignItems: "center",
    gap: 6,
    marginTop: 30,
  },
  versionText: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Brand.muted,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 9,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  infoText: {
    flex: 1,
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
  sheetButton: {
    marginTop: 14,
  },
  paymentCard: {
    height: 168,
    borderRadius: 18,
    padding: 18,
    overflow: "hidden",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  paymentTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paymentBrand: {
    fontFamily: Fonts.headingBold,
    fontSize: 18,
    color: Brand.white,
    letterSpacing: 1,
  },
  contactless: {
    transform: [{ rotate: "90deg" }],
  },
  paymentNumber: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 18,
    letterSpacing: 2,
    color: Brand.white,
  },
  paymentBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  paymentName: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9.5,
    letterSpacing: 0.8,
    color: "#D6DFEC",
  },
  paymentExpiry: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    color: "#D6DFEC",
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F8FAFD",
    borderRadius: 14,
    padding: 12,
  },
  paymentIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  paymentInfo: {
    flex: 1,
    gap: 1,
  },
  paymentLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12.5,
    color: Brand.navy,
  },
  paymentMeta: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    color: Brand.muted,
  },
  paymentNote: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: Brand.muted,
    marginTop: 12,
  },
  faq: {
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: Brand.line,
    gap: 3,
  },
  faqQuestion: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Brand.navy,
  },
  faqAnswer: {
    fontFamily: Fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
    color: Brand.muted,
  },
});
