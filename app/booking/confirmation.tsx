import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BookingMissing } from "@/components/booking/booking-missing";
import { TicketCard } from "@/components/booking/ticket-card";
import { LarayaLogo } from "@/components/brand/logo";
import { AppButton } from "@/components/ui/app-button";
import { Brand, Fonts, MAX_WIDTH } from "@/constants/brand";
import { useBooking } from "@/context/booking-context";
import { downloadTicket, shareTicketWhatsApp } from "@/lib/ticket-actions";

export default function ConfirmationScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const { ready, getReservation, lastReservation, resetBooking } = useBooking();
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const checkScale = useRef(new Animated.Value(0.4)).current;
  const checkOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(checkScale, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 12 }),
      Animated.timing(checkOpacity, { toValue: 1, duration: 260, useNativeDriver: true }),
    ]).start();
  }, [checkOpacity, checkScale]);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={Brand.orange} />
      </View>
    );
  }

  const reservation = (params.id ? getReservation(String(params.id)) : undefined) ?? lastReservation;

  if (!reservation) {
    return (
      <BookingMissing
        title="No encontramos tu reserva"
        message="Vuelve a iniciar la búsqueda para generar un nuevo boleto."
      />
    );
  }

  const goHome = () => {
    resetBooking();
    router.replace("/(tabs)");
  };

  const handleDownload = async () => {
    try {
      setActionMessage(null);
      await downloadTicket(reservation);
    } catch {
      setActionMessage("No pudimos generar la descarga. Intenta de nuevo.");
    }
  };

  const handleShare = async () => {
    try {
      setActionMessage(null);
      await shareTicketWhatsApp(reservation);
    } catch {
      setActionMessage("No pudimos abrir WhatsApp. Intenta de nuevo.");
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#0C2442", Brand.navy, Brand.navyDeep]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glow} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}
      >
        <View style={styles.content}>
          <View style={styles.topRow}>
            <LarayaLogo size="md" tone="light" />
            <Pressable
              onPress={goHome}
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              style={({ pressed }) => [styles.close, pressed && { opacity: 0.7 }]}
            >
              <Ionicons name="close" size={19} color={Brand.white} />
            </Pressable>
          </View>

          <Animated.View
            style={[
              styles.check,
              { opacity: checkOpacity, transform: [{ scale: checkScale }] },
            ]}
          >
            <Ionicons name="checkmark" size={38} color={Brand.white} />
          </Animated.View>

          <Text style={styles.title}>¡Reserva Confirmada!</Text>
          <Text style={styles.subtitle}>
            Tu boleto ha sido enviado a {reservation.passenger.email} y a tu WhatsApp.
          </Text>

          <View style={styles.ticketWrap}>
            <TicketCard reservation={reservation} notchColor={Brand.navy} />
          </View>

          <View style={styles.actions}>
            <AppButton
              label="Descargar Boleto"
              variant="secondary"
              size="lg"
              onPress={handleDownload}
              icon={<Ionicons name="download-outline" size={18} color={Brand.navy} />}
            />
            <AppButton
              label="Compartir por WhatsApp"
              variant="whatsapp"
              size="lg"
              onPress={handleShare}
              icon={<Ionicons name="logo-whatsapp" size={19} color="#063A21" />}
            />
          </View>

          {actionMessage ? <Text style={styles.actionMessage}>{actionMessage}</Text> : null}

          <Pressable
            onPress={goHome}
            accessibilityRole="button"
            style={({ pressed }) => [styles.homeLink, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="home-outline" size={16} color={Brand.orangeLight} />
            <Text style={styles.homeLinkText}>Volver al inicio</Text>
          </Pressable>

          <Text style={styles.note}>
            Guarda tu código. También puedes consultar este boleto en Mis viajes.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.navy,
  },
  loading: {
    flex: 1,
    backgroundColor: Brand.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(245,130,32,0.13)",
    top: -140,
    right: -100,
  },
  content: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
    alignItems: "center",
  },
  topRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  close: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  check: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: Brand.success,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 26,
    borderWidth: 6,
    borderColor: "rgba(23,166,115,0.25)",
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 27,
    color: Brand.white,
    letterSpacing: -0.6,
    marginTop: 16,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: "#B9C7DA",
    textAlign: "center",
    marginTop: 6,
    maxWidth: 330,
  },
  ticketWrap: {
    width: "100%",
    marginTop: 20,
  },
  actions: {
    width: "100%",
    gap: 10,
    marginTop: 18,
  },
  actionMessage: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11.5,
    color: "#FFB4A8",
    marginTop: 8,
    textAlign: "center",
  },
  homeLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 18,
    paddingVertical: 8,
  },
  homeLinkText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12.5,
    color: Brand.orangeLight,
  },
  note: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: "#8FA2BA",
    textAlign: "center",
    marginTop: 4,
  },
});
