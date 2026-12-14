import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Brand, Fonts } from "@/constants/brand";

interface OptionRowProps {
  label: string;
  description?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  selected?: boolean;
  onPress: () => void;
  trailing?: React.ReactNode;
  compact?: boolean;
}

export function OptionRow({
  label,
  description,
  icon,
  selected = false,
  onPress,
  trailing,
  compact = false,
}: OptionRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.row,
        compact && styles.rowCompact,
        selected && styles.rowSelected,
        pressed && { opacity: 0.75 },
      ]}
    >
      {icon ? (
        <View style={[styles.icon, selected && styles.iconSelected]}>
          <Ionicons name={icon} size={18} color={selected ? Brand.navy : Brand.inkSoft} />
        </View>
      ) : null}
      <View style={styles.text}>
        <Text style={styles.label}>{label}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      {trailing ?? (
        <View style={[styles.radio, selected && styles.radioSelected]}>
          {selected ? <View style={styles.radioDot} /> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Brand.line,
    backgroundColor: "#FBFCFE",
    marginBottom: 9,
  },
  rowCompact: {
    paddingVertical: 11,
  },
  rowSelected: {
    borderColor: Brand.orange,
    backgroundColor: Brand.orangeSoft,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#EEF2F7",
    alignItems: "center",
    justifyContent: "center",
  },
  iconSelected: {
    backgroundColor: "#FFE0C2",
  },
  text: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Brand.navy,
  },
  description: {
    fontFamily: Fonts.body,
    fontSize: 11.5,
    color: Brand.muted,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Brand.lineStrong,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Brand.white,
  },
  radioSelected: {
    borderColor: Brand.orange,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Brand.orange,
  },
});
