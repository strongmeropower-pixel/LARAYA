import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/app-button";
import { Brand, Fonts } from "@/constants/brand";

interface BookingMissingProps {
  title?: string;
  message?: string;
}

export function BookingMissing({
  title = "Empieza por elegir tu viaje",
  message = "Para continuar necesitamos la ruta, la fecha y el horario que quieres reservar.",
}: BookingMissingProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top + 24 }]}>
      <View style={styles.iconWrap}>
        <Ionicons name="bus-outline" size={38} color={Brand.orange} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      <AppButton
        label="Buscar un viaje"
        onPress={() => router.replace("/(tabs)")}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.white,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 10,
  },
  iconWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  title: {
    fontFamily: Fonts.headingBold,
    fontSize: 22,
    color: Brand.navy,
    textAlign: "center",
  },
  message: {
    fontFamily: Fonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    color: Brand.muted,
    textAlign: "center",
  },
  button: {
    marginTop: 18,
    width: 220,
  },
});
