import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LarayaLogo } from "@/components/brand/logo";
import { AppButton } from "@/components/ui/app-button";
import { Brand, Fonts, MAX_WIDTH, softShadow } from "@/constants/brand";
import { DEFAULT_ROLE_PROFILES, useAuth, type UserRole } from "@/context/auth-context";

interface RoleOption {
  id: UserRole;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: "/(tabs)" | "/driver" | "/admin";
}

const ROLES: RoleOption[] = [
  {
    id: "client",
    title: "Cliente",
    description: "Reservas de turismo, traslados ejecutivos y boletos",
    icon: "person-outline",
    route: "/(tabs)",
  },
  {
    id: "driver",
    title: "Conductor",
    description: "Agenda de viajes, checklist de unidad y bitácora",
    icon: "car-sport-outline",
    route: "/driver",
  },
  {
    id: "admin",
    title: "Administrador",
    description: "Panel operativo, ventas y gestión de flota turística",
    icon: "shield-checkmark-outline",
    route: "/admin",
  },
];

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>("client");
  const [email, setEmail] = useState(DEFAULT_ROLE_PROFILES.client.email);
  const [password, setPassword] = useState("123456");

  const activeRole = ROLES.find((r) => r.id === selectedRole) ?? ROLES[0];

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(DEFAULT_ROLE_PROFILES[role].email);
  };

  const handleLogin = () => {
    login(selectedRole, email);
    router.replace(activeRole.route);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom + 24, 32) }}
        >
          <LinearGradient colors={["#0C2442", Brand.navy]} style={styles.header}>
            <View style={[styles.headerInner, { paddingTop: insets.top + 22 }]}>
              <LarayaLogo size="lg" tone="light" />
              <Text style={styles.badge}>TURISMO Y TRANSPORTE ESPECIAL</Text>
              <Text style={styles.title}>Bienvenido a Laraya</Text>
              <Text style={styles.subtitle}>
                Selecciona tu módulo para iniciar sesión con acceso genérico de demostración.
              </Text>
            </View>
          </LinearGradient>

          <View style={styles.content}>
            <Text style={styles.sectionLabel}>1. Selecciona tu módulo</Text>
            <View style={styles.rolesList}>
              {ROLES.map((role) => {
                const isSelected = selectedRole === role.id;
                return (
                  <Pressable
                    key={role.id}
                    onPress={() => handleSelectRole(role.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    style={({ pressed }) => [
                      styles.roleCard,
                      isSelected && styles.roleCardActive,
                      pressed && { opacity: 0.9 },
                    ]}
                  >
                    <View
                      style={[
                        styles.roleIconWrap,
                        isSelected && styles.roleIconWrapActive,
                      ]}
                    >
                      <Ionicons
                        name={role.icon}
                        size={22}
                        color={isSelected ? Brand.white : Brand.navy}
                      />
                    </View>
                    <View style={styles.roleText}>
                      <Text
                        style={[
                          styles.roleTitle,
                          isSelected && styles.roleTitleActive,
                        ]}
                      >
                        Módulo {role.title}
                      </Text>
                      <Text style={styles.roleDesc}>{role.description}</Text>
                    </View>
                    <Ionicons
                      name={isSelected ? "checkmark-circle" : "ellipse-outline"}
                      size={22}
                      color={isSelected ? Brand.orange : Brand.line}
                    />
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.formCard}>
              <Text style={styles.sectionLabel}>2. Inicio de sesión genérico</Text>

              <View style={styles.field}>
                <Text style={styles.label}>Correo electrónico</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="mail-outline" size={18} color={Brand.muted} />
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    placeholder="correo@laraya.com"
                    placeholderTextColor={Brand.muted}
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Contraseña</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="lock-closed-outline" size={18} color={Brand.muted} />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    placeholder="••••••"
                    placeholderTextColor={Brand.muted}
                    style={styles.input}
                  />
                </View>
              </View>

              <Text style={styles.helperText}>
                Acceso genérico habilitado: puedes ingresar con las credenciales precargadas o
                cualquier correo para probar el módulo de {activeRole.title}.
              </Text>

              <AppButton
                label={`Entrar como ${activeRole.title}`}
                onPress={handleLogin}
                icon={<Ionicons name="log-in-outline" size={18} color={Brand.navy} />}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  flex: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 34,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerInner: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    gap: 10,
  },
  badge: {
    alignSelf: "flex-start",
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(247, 148, 29, 0.18)",
    color: Brand.orangeLight,
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  title: {
    color: Brand.white,
    fontFamily: Fonts.heading,
    fontSize: 28,
    lineHeight: 34,
  },
  subtitle: {
    color: "rgba(255,255,255,0.78)",
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  content: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 14,
  },
  sectionLabel: {
    color: Brand.navy,
    fontFamily: Fonts.headingBold,
    fontSize: 15,
  },
  rolesList: {
    gap: 10,
  },
  roleCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: Brand.white,
    borderWidth: 1.5,
    borderColor: Brand.line,
    ...softShadow,
  },
  roleCardActive: {
    borderColor: Brand.orange,
    backgroundColor: "#FFFBF5",
  },
  roleIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Brand.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  roleIconWrapActive: {
    backgroundColor: Brand.navy,
  },
  roleText: {
    flex: 1,
    gap: 2,
  },
  roleTitle: {
    color: Brand.navy,
    fontFamily: Fonts.headingBold,
    fontSize: 15,
  },
  roleTitleActive: {
    color: Brand.navyDeep,
  },
  roleDesc: {
    color: Brand.muted,
    fontFamily: Fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  formCard: {
    marginTop: 4,
    padding: 18,
    borderRadius: 18,
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: Brand.line,
    gap: 14,
    ...softShadow,
  },
  field: {
    gap: 6,
  },
  label: {
    color: Brand.navy,
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 12,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.line,
  },
  input: {
    flex: 1,
    color: Brand.navy,
    fontFamily: Fonts.body,
    fontSize: 14,
  },
  helperText: {
    color: Brand.muted,
    fontFamily: Fonts.body,
    fontSize: 12,
    lineHeight: 17,
  },
});
