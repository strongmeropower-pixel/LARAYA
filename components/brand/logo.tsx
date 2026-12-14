import { Image, StyleSheet, Text, View } from "react-native";

import { Brand, Fonts } from "@/constants/brand";

type LogoSize = "sm" | "md" | "lg";
type LogoTone = "light" | "dark";

const SIZES: Record<LogoSize, { mark: number; word: number; sub: number; line: number; gap: number }> = {
  sm: { mark: 22, word: 12.5, sub: 5.6, line: 8, gap: 6 },
  md: { mark: 30, word: 16.5, sub: 7, line: 10, gap: 8 },
  lg: { mark: 40, word: 21, sub: 8.5, line: 12, gap: 10 },
};

interface LarayaLogoProps {
  size?: LogoSize;
  tone?: LogoTone;
}

export function LarayaLogo({ size = "md", tone = "light" }: LarayaLogoProps) {
  const scale = SIZES[size];
  const wordColor = tone === "light" ? Brand.white : Brand.navy;
  const markAspect = 1234 / 1178;

  return (
    <View style={[styles.row, { gap: scale.gap }]} accessibilityLabel="Laraya Express">
      <Image
        source={require("../../assets/images/brand-mark.png")}
        style={{ width: scale.mark * markAspect, height: scale.mark }}
        resizeMode="contain"
      />
      <View>
        <Text
          style={[
            styles.word,
            { color: wordColor, fontSize: scale.word, lineHeight: scale.word * 1.08 },
          ]}
        >
          LARAYA
        </Text>
        <View style={[styles.subRow, { marginTop: scale.sub * 0.18 }]}>
          <View style={{ width: scale.line, height: 2, backgroundColor: Brand.orange }} />
          <Text style={[styles.sub, { color: tone === "light" ? "#C9D4E4" : Brand.muted, fontSize: scale.sub }]}>
            EXPRESS
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  word: {
    fontFamily: Fonts.heading,
    letterSpacing: 0.4,
  },
  subRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  sub: {
    fontFamily: Fonts.bodySemi,
    letterSpacing: 2.6,
  },
});
