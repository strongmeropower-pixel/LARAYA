import { Platform, type ViewStyle } from "react-native";

export const Brand = {
  navy: "#071A33",
  navyDeep: "#04101F",
  navyMid: "#0C2442",
  navyCard: "#102E51",
  orange: "#F58220",
  orangeDark: "#D96A0B",
  orangeLight: "#FFA24D",
  orangeSoft: "#FFF2E5",
  cream: "#FFF9F2",
  white: "#FFFFFF",
  background: "#F4F6FA",
  surface: "#FFFFFF",
  line: "#E7EBF2",
  lineStrong: "#D5DCE8",
  ink: "#0B1B30",
  inkSoft: "#33455F",
  muted: "#6C7B91",
  success: "#17A673",
  successSoft: "#E6F7F0",
  danger: "#D93F3F",
  dangerSoft: "#FDECEC",
  warning: "#C97A0A",
  warningSoft: "#FFF4DF",
  info: "#2F6FDB",
  infoSoft: "#EAF1FF",
} as const;

export const Fonts = {
  heading: "Montserrat_800ExtraBold",
  headingBold: "Montserrat_700Bold",
  headingSemi: "Montserrat_600SemiBold",
  body: "Inter_400Regular",
  bodyMedium: "Inter_500Medium",
  bodySemi: "Inter_600SemiBold",
  bodyBold: "Inter_700Bold",
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const cardShadow: ViewStyle = Platform.select<ViewStyle>({
  web: {
    boxShadow: "0 10px 30px rgba(7, 26, 51, 0.08)",
  } as ViewStyle,
  default: {
    shadowColor: "#071A33",
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
}) as ViewStyle;

export const softShadow: ViewStyle = Platform.select<ViewStyle>({
  web: {
    boxShadow: "0 4px 14px rgba(7, 26, 51, 0.06)",
  } as ViewStyle,
  default: {
    shadowColor: "#071A33",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
}) as ViewStyle;

export const MAX_WIDTH = 560;
