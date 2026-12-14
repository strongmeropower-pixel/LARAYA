import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { BookingMissing } from "@/components/booking/booking-missing";
import { FlowHeader } from "@/components/booking/flow-header";
import { AppButton } from "@/components/ui/app-button";
import { AppScreen, BottomBar } from "@/components/ui/app-screen";
import { TextField } from "@/components/ui/text-field";
import { IMAGES } from "@/constants/assets";
import { Brand, Fonts } from "@/constants/brand";
import { useBooking } from "@/context/booking-context";
import {
  normalizePassenger,
  validatePassenger,
} from "@/lib/booking/validation";
import type { Passenger, PassengerErrors } from "@/types/booking";

export default function PassengerScreen() {
  const { trip, seats, passenger, setPassenger } = useBooking();
  const [form, setForm] = useState<Passenger>(passenger);
  const [errors, setErrors] = useState<PassengerErrors>({});

  if (!trip || seats.length === 0) {
    return (
      <BookingMissing
        title="Tu reserva aún no tiene asientos"
        message="Elige un viaje y tus asientos para continuar con tus datos."
      />
    );
  }

  const updateField = (field: keyof Passenger, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const continueToSummary = () => {
    const nextErrors = validatePassenger(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setPassenger(normalizePassenger(form));
    router.push("/booking/summary");
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.root}>
        <StatusBar style="dark" />
        <FlowHeader
          activeStep={2}
          title="Datos del pasajero"
          subtitle="Completa la información para tu reserva"
          onBack={() => router.back()}
        />
        <AppScreen
          contentStyle={styles.content}
          footer={
            <BottomBar>
              <View style={styles.footerRow}>
                <AppButton
                  label="Volver"
                  variant="secondary"
                  size="lg"
                  onPress={() => router.back()}
                  style={styles.backButton}
                />
                <AppButton
                  label="Continuar"
                  size="lg"
                  onPress={continueToSummary}
                  iconRight={<Ionicons name="arrow-forward" size={17} color={Brand.navy} />}
                  style={styles.continueButton}
                />
              </View>
            </BottomBar>
          }
        >
          <View style={styles.banner}>
            <Image source={IMAGES.passenger} style={styles.bannerImage} resizeMode="cover" />
            <LinearGradient
              colors={["#071A33", "rgba(7,26,51,0.94)", "rgba(7,26,51,0.12)"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.bannerContent}>
              <Text style={styles.bannerEyebrow}>RESERVA SEGURA</Text>
              <Text style={styles.bannerTitle}>Tu viaje empieza aquí</Text>
              <Text style={styles.bannerSub}>
                Solo necesitamos unos datos para emitir tu boleto.
              </Text>
            </View>
          </View>

          <View style={styles.formHeader}>
            <View style={styles.formIcon}>
              <Ionicons name="person-outline" size={18} color={Brand.orangeDark} />
            </View>
            <View>
              <Text style={styles.formTitle}>Información del pasajero</Text>
              <Text style={styles.formSub}>Los campos son obligatorios</Text>
            </View>
          </View>

          <View style={styles.form}>
            <TextField
              label="Nombre completo"
              icon="person-outline"
              placeholder="Juan Pérez García"
              value={form.fullName}
              onChangeText={(value) => updateField("fullName", value)}
              error={errors.fullName}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              maxLength={60}
            />
            <TextField
              label="Documento de identidad"
              icon="card-outline"
              placeholder="V-12345678"
              value={form.documentId}
              onChangeText={(value) => updateField("documentId", value.toUpperCase())}
              error={errors.documentId}
              autoCapitalize="characters"
              maxLength={11}
            />
            <TextField
              label="Teléfono / WhatsApp"
              icon="call-outline"
              placeholder="0412 123 4567"
              value={form.phone}
              onChangeText={(value) => updateField("phone", value)}
              error={errors.phone}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              maxLength={18}
            />
            <TextField
              label="Correo electrónico"
              icon="mail-outline"
              placeholder="juan@email.com"
              value={form.email}
              onChangeText={(value) => updateField("email", value)}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              maxLength={80}
            />
          </View>

          <View style={styles.privacy}>
            <Ionicons name="lock-closed-outline" size={14} color={Brand.muted} />
            <Text style={styles.privacyText}>
              Tus datos solo se usan para emitir el boleto y avisarte sobre este viaje.
            </Text>
          </View>
        </AppScreen>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  root: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  banner: {
    height: 148,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: Brand.navy,
    justifyContent: "center",
  },
  bannerImage: {
    position: "absolute",
    right: 0,
    top: 0,
    width: "62%",
    height: "100%",
  },
  bannerContent: {
    paddingHorizontal: 16,
    maxWidth: "66%",
    gap: 3,
  },
  bannerEyebrow: {
    fontFamily: Fonts.bodySemi,
    fontSize: 8.5,
    letterSpacing: 1.6,
    color: Brand.orangeLight,
  },
  bannerTitle: {
    fontFamily: Fonts.headingBold,
    fontSize: 19,
    lineHeight: 24,
    color: Brand.white,
    letterSpacing: -0.3,
  },
  bannerSub: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: "rgba(255,255,255,0.75)",
  },
  formHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 22,
    marginBottom: 12,
  },
  formIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  formTitle: {
    fontFamily: Fonts.headingBold,
    fontSize: 16.5,
    color: Brand.navy,
  },
  formSub: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Brand.muted,
    marginTop: 1,
  },
  form: {
    gap: 14,
  },
  privacy: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    paddingVertical: 16,
  },
  privacyText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: Brand.muted,
  },
  footerRow: {
    flexDirection: "row",
    gap: 10,
  },
  backButton: {
    width: 112,
  },
  continueButton: {
    flex: 1,
  },
});
