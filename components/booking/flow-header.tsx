import Ionicons from "@expo/vector-icons/Ionicons";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LarayaLogo } from "@/components/brand/logo";
import { StepProgress } from "@/components/ui/step-progress";
import { Brand, Fonts, MAX_WIDTH } from "@/constants/brand";

interface FlowHeaderProps {
  title: string;
  subtitle?: string;
  activeStep: number;
  onBack: () => void;
}

export function FlowHeader({ title, subtitle, activeStep, onBack }: FlowHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <View style={[styles.inner, { paddingTop: insets.top + 10 }]}>
        <View style={styles.topRow}>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}
          >
            <Ionicons name="chevron-back" size={21} color={Brand.navy} />
          </Pressable>
          <View style={styles.logoWrap}>
            <LarayaLogo size="sm" tone="dark" />
          </View>
          <Pressable
            onPress={() => Linking.openURL("tel:+582665551234")}
            accessibilityRole="button"
            accessibilityLabel="Atención 24/7"
            style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}
          >
            <Ionicons name="headset-outline" size={20} color={Brand.navy} />
          </Pressable>
        </View>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        <View style={styles.progress}>
          <StepProgress activeIndex={activeStep} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: Brand.white,
    borderBottomWidth: 1,
    borderBottomColor: Brand.line,
  },
  inner: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 40,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F2F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  logoWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    pointerEvents: "none",
  },
  titleBlock: {
    marginTop: 18,
    gap: 4,
  },
  title: {
    fontFamily: Fonts.headingBold,
    fontSize: 25,
    letterSpacing: -0.5,
    color: Brand.navy,
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 13.5,
    color: Brand.muted,
  },
  progress: {
    marginTop: 16,
  },
});
