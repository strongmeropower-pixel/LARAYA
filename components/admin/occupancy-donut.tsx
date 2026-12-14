import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { Brand, Fonts } from "@/constants/brand";

interface OccupancyDonutProps {
  percent: number;
  size?: number;
}

export function OccupancyDonut({ percent, size = 128 }: OccupancyDonutProps) {
  const strokeWidth = 15;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (Math.min(percent, 100) / 100) * circumference;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#EEF1F6"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={Brand.orange}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.value}>{percent}%</Text>
        <Text style={styles.label}>Ocupación</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
  },
  value: {
    fontFamily: Fonts.headingBold,
    fontSize: 25,
    color: Brand.navy,
    letterSpacing: -0.5,
  },
  label: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9.5,
    color: Brand.muted,
  },
});
