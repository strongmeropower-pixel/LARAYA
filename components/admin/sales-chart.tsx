import { View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Line, Path, Stop, Text as SvgText } from "react-native-svg";

import { Brand, Fonts } from "@/constants/brand";
import { SALES_SERIES } from "@/data/seed";

const HEIGHT = 158;
const DESIGN_WIDTH = 500;
const PADDING = { top: 14, right: 14, bottom: 26, left: 14 };
const MIN = 5000;
const MAX = 12000;

export function SalesChart() {
  const innerWidth = DESIGN_WIDTH - PADDING.left - PADDING.right;
  const innerHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const stepX = innerWidth / (SALES_SERIES.length - 1);

  const points = SALES_SERIES.map((item, index) => ({
    x: PADDING.left + index * stepX,
    y: PADDING.top + (1 - (item.value - MIN) / (MAX - MIN)) * innerHeight,
    ...item,
  }));

  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)},${point.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${HEIGHT - PADDING.bottom} L${points[0].x.toFixed(1)},${HEIGHT - PADDING.bottom} Z`;

  return (
    <View style={{ width: "100%" }}>
      <Svg
        width="100%"
        height={HEIGHT}
        viewBox={`0 0 ${DESIGN_WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={Brand.orange} stopOpacity="0.28" />
            <Stop offset="1" stopColor={Brand.orange} stopOpacity="0.02" />
          </LinearGradient>
        </Defs>
        {[0, 0.5, 1].map((ratio) => (
          <Line
            key={ratio}
            x1={PADDING.left}
            x2={DESIGN_WIDTH - PADDING.right}
            y1={PADDING.top + ratio * innerHeight}
            y2={PADDING.top + ratio * innerHeight}
            stroke="#EEF1F6"
            strokeWidth={1}
            strokeDasharray="4 5"
          />
        ))}
        <Path d={areaPath} fill="url(#salesFill)" />
        <Path
          d={linePath}
          fill="none"
          stroke={Brand.orange}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map((point) => (
          <Circle
            key={point.month}
            cx={point.x}
            cy={point.y}
            r={3.6}
            fill={Brand.white}
            stroke={Brand.orange}
            strokeWidth={2}
          />
        ))}
        {points.map((point) => (
          <SvgText
            key={`label-${point.month}`}
            x={point.x}
            y={HEIGHT - 8}
            fontSize={9.5}
            fontFamily={Fonts.bodyMedium}
            fill={Brand.muted}
            textAnchor="middle"
          >
            {point.month}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}
