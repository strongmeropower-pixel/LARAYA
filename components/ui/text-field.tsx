import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import { Brand, Fonts } from "@/constants/brand";

interface TextFieldProps extends Omit<TextInputProps, "style"> {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function TextField({
  label,
  icon,
  error,
  containerStyle,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error);

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputWrap,
          focused && styles.inputFocused,
          hasError && styles.inputError,
        ]}
      >
        <Ionicons name={icon} size={18} color={hasError ? Brand.danger : focused ? Brand.orange : Brand.muted} />
        <TextInput
          placeholderTextColor="#98A4B7"
          style={styles.input}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />
      </View>
      {hasError ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={13} color={Brand.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 7,
  },
  label: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12.5,
    color: Brand.inkSoft,
    letterSpacing: 0.1,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Brand.line,
    backgroundColor: "#FBFCFE",
  },
  inputFocused: {
    borderColor: Brand.orange,
    backgroundColor: Brand.white,
  },
  inputError: {
    borderColor: Brand.danger,
    backgroundColor: "#FFFAFA",
  },
  input: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 14.5,
    color: Brand.ink,
    paddingVertical: 12,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  errorText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11.5,
    color: Brand.danger,
    flex: 1,
  },
});
