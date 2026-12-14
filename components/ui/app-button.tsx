import { useRef, type ReactNode } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { Brand, Fonts } from "@/constants/brand";

type ButtonVariant = "primary" | "dark" | "secondary" | "ghost" | "success" | "whatsapp" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface AppButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconRight?: ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

const VARIANTS: Record<ButtonVariant, { background: string; border: string; text: string }> = {
  primary: { background: Brand.orange, border: Brand.orange, text: Brand.navy },
  dark: { background: Brand.navy, border: Brand.navy, text: Brand.white },
  secondary: { background: Brand.white, border: Brand.lineStrong, text: Brand.navy },
  ghost: { background: "transparent", border: "transparent", text: Brand.navy },
  success: { background: Brand.success, border: Brand.success, text: Brand.white },
  whatsapp: { background: "#25D366", border: "#25D366", text: "#063A21" },
  danger: { background: Brand.danger, border: Brand.danger, text: Brand.white },
};

const SIZES: Record<ButtonSize, { height: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { height: 40, paddingHorizontal: 14, fontSize: 13 },
  md: { height: 48, paddingHorizontal: 18, fontSize: 14.5 },
  lg: { height: 54, paddingHorizontal: 22, fontSize: 15.5 },
};

export function AppButton({
  label,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  disabled = false,
  style,
  textStyle,
  accessibilityLabel,
}: AppButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const palette = VARIANTS[variant];
  const metrics = SIZES[size];

  const animate = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animate(0.97)}
      onPressOut={() => animate(1)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.pressable,
        { opacity: disabled ? 0.45 : pressed ? 0.92 : 1 },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.content,
          {
            height: metrics.height,
            paddingHorizontal: metrics.paddingHorizontal,
            backgroundColor: palette.background,
            borderColor: palette.border,
            transform: [{ scale }],
          },
        ]}
      >
        {icon}
        <Text
          numberOfLines={1}
          style={[
            styles.label,
            { color: palette.text, fontSize: metrics.fontSize },
            textStyle,
          ]}
        >
          {label}
        </Text>
        {iconRight}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    alignSelf: "stretch",
  },
  content: {
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  label: {
    fontFamily: Fonts.bodySemi,
    letterSpacing: 0.1,
  },
});
