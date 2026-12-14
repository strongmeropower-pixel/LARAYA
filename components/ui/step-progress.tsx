import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, View } from "react-native";

import { Brand, Fonts } from "@/constants/brand";

export const BOOKING_STEPS = ["Buscar", "Seleccionar", "Pagar", "Confirmar"] as const;

interface StepProgressProps {
  activeIndex: number;
  steps?: readonly string[];
}

export function StepProgress({ activeIndex, steps = BOOKING_STEPS }: StepProgressProps) {
  return (
    <View style={styles.wrapper} accessibilityLabel={`Paso ${activeIndex + 1} de ${steps.length}`}>
      <View style={styles.track} />
      <View style={styles.row}>
        {steps.map((step, index) => {
          const done = index < activeIndex;
          const active = index === activeIndex;
          return (
            <View key={step} style={styles.step}>
              <View
                style={[
                  styles.circle,
                  done && styles.circleDone,
                  active && styles.circleActive,
                  !done && !active && styles.circleTodo,
                ]}
              >
                {done ? (
                  <Ionicons name="checkmark" size={13} color={Brand.white} />
                ) : (
                  <Text
                    style={[
                      styles.number,
                      active && styles.numberActive,
                      !done && !active && styles.numberTodo,
                    ]}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>
              <Text
                numberOfLines={1}
                style={[styles.label, done && styles.labelDone, active && styles.labelActive]}
              >
                {step}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 6,
    paddingTop: 2,
  },
  track: {
    position: "absolute",
    top: 13,
    left: "12.5%",
    right: "12.5%",
    height: 2,
    borderRadius: 1,
    backgroundColor: Brand.line,
  },
  row: {
    flexDirection: "row",
  },
  step: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  circleDone: {
    backgroundColor: Brand.navy,
  },
  circleActive: {
    backgroundColor: Brand.white,
    borderWidth: 2,
    borderColor: Brand.orange,
  },
  circleTodo: {
    backgroundColor: Brand.white,
    borderWidth: 1.5,
    borderColor: Brand.lineStrong,
  },
  number: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11.5,
    color: Brand.navy,
  },
  numberActive: {
    color: Brand.orange,
  },
  numberTodo: {
    color: Brand.muted,
  },
  label: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9.5,
    letterSpacing: 0.1,
    color: Brand.muted,
  },
  labelDone: {
    color: Brand.navy,
    fontFamily: Fonts.bodySemi,
  },
  labelActive: {
    color: Brand.orange,
    fontFamily: Fonts.bodySemi,
  },
});
