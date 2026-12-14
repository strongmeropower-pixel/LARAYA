import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { Brand, Fonts } from "@/constants/brand";

export type ChipTone = "neutral" | "orange" | "success" | "danger" | "warning" | "info" | "navy";

interface ChipProps {
  label: string;
  tone?: ChipTone;
  dot?: boolean;
  style?: StyleProp<ViewStyle>;
}

const TONES: Record<ChipTone, { background: string; text: string; dot: string }> = {
  neutral: { background: "#EEF1F6", text: Brand.inkSoft, dot: Brand.muted },
  orange: { background: Brand.orangeSoft, text: Brand.orangeDark, dot: Brand.orange },
  success: { background: Brand.successSoft, text: "#0F7A55", dot: Brand.success },
  danger: { background: Brand.dangerSoft, text: "#B32B2B", dot: Brand.danger },
  warning: { background: Brand.warningSoft, text: "#8C5505", dot: "#E0A02A" },
  info: { background: Brand.infoSoft, text: "#2455A8", dot: Brand.info },
  navy: { background: Brand.navy, text: Brand.white, dot: Brand.orange },
};

export function Chip({ label, tone = "neutral", dot = false, style }: ChipProps) {
  const palette = TONES[tone] ?? TONES.neutral;
  return (
    <View style={[styles.chip, { backgroundColor: palette.background }, style]}>
      {dot ? <View style={[styles.dot, { backgroundColor: palette.dot }]} /> : null}
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
    letterSpacing: 0.2,
  },
});
