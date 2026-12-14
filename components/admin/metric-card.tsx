import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, View } from "react-native";

import { Brand, Fonts, softShadow } from "@/constants/brand";

interface MetricCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  delta: string;
  tone?: "orange" | "navy" | "success" | "info";
}

const TONES = {
  orange: { background: Brand.orangeSoft, icon: Brand.orangeDark },
  navy: { background: "#E9EEF6", icon: Brand.navy },
  success: { background: Brand.successSoft, icon: Brand.success },
  info: { background: Brand.infoSoft, icon: Brand.info },
};

export function MetricCard({ icon, label, value, delta, tone = "orange" }: MetricCardProps) {
  const palette = TONES[tone];
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: palette.background }]}>
          <Ionicons name={icon} size={17} color={palette.icon} />
        </View>
        <View style={styles.delta}>
          <Ionicons name="trending-up" size={11} color={Brand.success} />
          <Text style={styles.deltaText}>{delta}</Text>
        </View>
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 120,
    backgroundColor: Brand.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.line,
    padding: 13,
    gap: 3,
    ...softShadow,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  delta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Brand.successSoft,
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  deltaText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 9,
    color: "#0F7A55",
  },
  value: {
    fontFamily: Fonts.headingBold,
    fontSize: 20,
    color: Brand.navy,
    letterSpacing: -0.4,
  },
  label: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9.5,
    color: Brand.muted,
  },
});
