import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { ImageBackground, Pressable, StyleSheet, Text, View } from "react-native";

import type { PopularRoute } from "@/constants/assets";
import { Brand, Fonts, softShadow } from "@/constants/brand";
import { formatPrice } from "@/lib/booking/format";

interface RouteCardProps {
  route: PopularRoute;
  onPress: () => void;
  width?: number;
}

export function RouteCard({ route, onPress, width = 168 }: RouteCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ruta ${route.origin} a ${route.destination}, desde ${formatPrice(route.fromPrice)}`}
      style={({ pressed }) => [styles.card, { width }, pressed && { opacity: 0.9 }]}
    >
      <ImageBackground
        source={route.image}
        style={styles.image}
        imageStyle={styles.imageInner}
        resizeMode="cover"
      >
        <LinearGradient
          colors={["rgba(7,26,51,0.05)", "rgba(7,26,51,0.55)", "rgba(7,26,51,0.96)"]}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.topBadge}>
          <Ionicons name="arrow-forward" size={13} color={Brand.navy} />
        </View>
        <View style={styles.content}>
          <Text style={styles.origin}>{route.origin}</Text>
          <Text style={styles.destination} numberOfLines={1}>
            {route.destination}
          </Text>
          <Text style={styles.tagline}>{route.tagline}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.from}>Desde</Text>
            <Text style={styles.price}>{formatPrice(route.fromPrice)}</Text>
          </View>
        </View>
      </ImageBackground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 186,
    borderRadius: 18,
    overflow: "hidden",
    ...softShadow,
  },
  image: {
    flex: 1,
    justifyContent: "flex-end",
  },
  imageInner: {
    borderRadius: 18,
    width: "100%",
    height: "100%",
  },
  topBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 12,
    gap: 1,
  },
  origin: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    color: "rgba(255,255,255,0.78)",
    letterSpacing: 0.3,
  },
  destination: {
    fontFamily: Fonts.headingBold,
    fontSize: 17,
    color: Brand.white,
    letterSpacing: -0.3,
  },
  tagline: {
    fontFamily: Fonts.body,
    fontSize: 9.5,
    color: "rgba(255,255,255,0.7)",
    marginTop: 1,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginTop: 6,
  },
  from: {
    fontFamily: Fonts.body,
    fontSize: 9.5,
    color: "rgba(255,255,255,0.75)",
  },
  price: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12.5,
    color: Brand.orangeLight,
  },
});
