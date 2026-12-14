import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LarayaLogo } from "@/components/brand/logo";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { OptionRow } from "@/components/ui/option-row";
import { SectionHeader } from "@/components/ui/section-header";
import { RouteCard } from "@/components/home/route-card";
import { SearchCard } from "@/components/home/search-card";
import { UpcomingTripCard } from "@/components/home/upcoming-trip-card";
import { IMAGES, POPULAR_ROUTES } from "@/constants/assets";
import { Brand, Fonts, MAX_WIDTH } from "@/constants/brand";
import { useBooking } from "@/context/booking-context";
import { formatPrice } from "@/lib/booking/format";

const TRUST_ITEMS = [
  { icon: "shield-checkmark-outline" as const, label: "Pago seguro" },
  { icon: "qr-code-outline" as const, label: "Boleto digital" },
  { icon: "headset-outline" as const, label: "Atención 24/7" },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { search, setSearch, reservations } = useBooking();
  const [routesOpen, setRoutesOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const upcoming = useMemo(() => {
    return reservations
      .filter((reservation) => reservation.status === "Confirmada")
      .sort((a, b) =>
        `${a.trip.date}${a.trip.departure}`.localeCompare(`${b.trip.date}${b.trip.departure}`),
      )[0];
  }, [reservations]);

  const openSearch = () => {
    if (search.origin === search.destination) return;
    router.push("/booking/select");
  };

  const chooseRoute = (origin: string, destination: string) => {
    setSearch({ ...search, origin, destination });
    setRoutesOpen(false);
    router.push("/booking/select");
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 26 }}
      >
        <ImageBackground source={IMAGES.hero} style={styles.hero} imageStyle={styles.heroImage}>
          <LinearGradient
            colors={["rgba(4,16,31,0.55)", "rgba(7,26,51,0.42)", "rgba(7,26,51,0.88)", Brand.navy]}
            locations={[0, 0.4, 0.78, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.heroTop, { paddingTop: insets.top + 10 }]}>
            <LarayaLogo size="md" tone="light" />
            <Pressable
              onPress={() => setNotificationsOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Notificaciones"
              style={({ pressed }) => [styles.bell, pressed && { opacity: 0.7 }]}
            >
              <Ionicons name="notifications-outline" size={20} color={Brand.white} />
              <View style={styles.bellDot} />
            </Pressable>
          </View>

          <View style={styles.heroContent}>
            <View style={styles.greetingRow}>
              <Ionicons name="sunny-outline" size={14} color={Brand.orangeLight} />
              <Text style={styles.greeting}>¡Hola, Juan!</Text>
            </View>
            <Text style={styles.headline}>
              Viaja sin{"\n"}
              <Text style={styles.headlineAccent}>complicaciones.</Text>
            </Text>
            <Text style={styles.heroSub}>
              Confort, seguridad y puntualidad en cada destino.
            </Text>
          </View>
        </ImageBackground>

        <View style={styles.searchWrap}>
          <SearchCard value={search} onChange={setSearch} onSearch={openSearch} />
        </View>

        <View style={styles.body}>
          <SectionHeader
            title="Rutas populares"
            actionLabel="Ver todas"
            onAction={() => setRoutesOpen(true)}
          />

          <View style={styles.carouselClip}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carouselContent}
            >
              {POPULAR_ROUTES.slice(0, 4).map((route) => (
                <RouteCard
                  key={route.id}
                  route={route}
                  onPress={() => chooseRoute(route.origin, route.destination)}
                />
              ))}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <SectionHeader
              title="Tu próximo viaje"
              actionLabel={upcoming ? "Mis viajes" : undefined}
              onAction={() => router.push("/(tabs)/trips")}
            />
            {upcoming ? (
              <UpcomingTripCard
                reservation={upcoming}
                onPress={() =>
                  router.push({ pathname: "/booking/ticket/[id]", params: { id: upcoming.id } })
                }
              />
            ) : (
              <View style={styles.emptyTrip}>
                <View style={styles.emptyIcon}>
                  <Ionicons name="bus-outline" size={22} color={Brand.orange} />
                </View>
                <View style={styles.emptyText}>
                  <Text style={styles.emptyTitle}>Aún no tienes un viaje planeado</Text>
                  <Text style={styles.emptySub}>
                    Elige tu ruta y guarda tu asiento en minutos.
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.trust}>
            {TRUST_ITEMS.map((item, index) => (
              <View key={item.label} style={[styles.trustItem, index > 0 && styles.trustDivider]}>
                <Ionicons name={item.icon} size={19} color={Brand.orangeDark} />
                <Text style={styles.trustLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          <LinearGradient
            colors={[Brand.navyMid, Brand.navy]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.banner}
          >
            <Ionicons name="bus" size={120} color="rgba(255,255,255,0.06)" style={styles.bannerBus} />
            <Text style={styles.bannerEyebrow}>LARAYA EXPRESS</Text>
            <Text style={styles.bannerTitle}>
              Viajar mejor,{"\n"}
              <Text style={styles.bannerAccent}>llegar más lejos.</Text>
            </Text>
            <View style={styles.bannerLine} />
            <Text style={styles.bannerSub}>
              Reservas en línea · Boletos digitales · Atención 24/7
            </Text>
          </LinearGradient>
        </View>
      </ScrollView>

      <BottomSheet
        visible={routesOpen}
        title="Nuestras rutas"
        subtitle="Toca una ruta para buscar horarios"
        onClose={() => setRoutesOpen(false)}
        scroll
      >
        {POPULAR_ROUTES.map((route) => (
          <OptionRow
            key={route.id}
            icon="bus-outline"
            label={`${route.origin} → ${route.destination}`}
            description={`${route.tagline} · Desde ${formatPrice(route.fromPrice)}`}
            onPress={() => chooseRoute(route.origin, route.destination)}
            trailing={<Ionicons name="chevron-forward" size={18} color={Brand.muted} />}
          />
        ))}
      </BottomSheet>

      <BottomSheet
        visible={notificationsOpen}
        title="Notificaciones"
        subtitle="Lo último de tus viajes"
        onClose={() => setNotificationsOpen(false)}
      >
        <View style={styles.notification}>
          <View style={[styles.notificationIcon, { backgroundColor: Brand.successSoft }]}>
            <Ionicons name="checkmark-circle" size={20} color={Brand.success} />
          </View>
          <View style={styles.notificationText}>
            <Text style={styles.notificationTitle}>Reserva confirmada</Text>
            <Text style={styles.notificationBody}>
              Tu boleto Maracaibo → Maicao está listo en Mis viajes.
            </Text>
            <Text style={styles.notificationTime}>Hace 5 minutos</Text>
          </View>
        </View>
        <View style={styles.notification}>
          <View style={[styles.notificationIcon, { backgroundColor: Brand.orangeSoft }]}>
            <Ionicons name="pricetag" size={20} color={Brand.orangeDark} />
          </View>
          <View style={styles.notificationText}>
            <Text style={styles.notificationTitle}>Tarifa Premium</Text>
            <Text style={styles.notificationBody}>
              Asientos reclinables y WiFi a bordo desde $45 en tus rutas favoritas.
            </Text>
            <Text style={styles.notificationTime}>Ayer</Text>
          </View>
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  hero: {
    minHeight: 382,
    paddingBottom: 74,
    justifyContent: "space-between",
  },
  heroImage: {
    resizeMode: "cover",
    width: "100%",
    height: "100%",
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  bell: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  bellDot: {
    position: "absolute",
    top: 10,
    right: 11,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Brand.orange,
    borderWidth: 1.5,
    borderColor: Brand.navy,
  },
  heroContent: {
    paddingHorizontal: 20,
    paddingTop: 22,
    gap: 6,
  },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  greeting: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12.5,
    color: "rgba(255,255,255,0.82)",
  },
  headline: {
    fontFamily: Fonts.heading,
    fontSize: 35,
    lineHeight: 41,
    letterSpacing: -1.2,
    color: Brand.white,
    marginTop: 2,
  },
  headlineAccent: {
    color: Brand.orange,
  },
  heroSub: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: "rgba(255,255,255,0.78)",
    maxWidth: 290,
    marginTop: 2,
  },
  searchWrap: {
    paddingHorizontal: 20,
    marginTop: -62,
    zIndex: 2,
  },
  body: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 26,
    gap: 14,
  },
  carouselClip: {
    marginHorizontal: -20,
    overflow: "hidden",
  },
  carouselContent: {
    paddingHorizontal: 20,
    paddingVertical: 4,
    gap: 12,
  },
  section: {
    marginTop: 12,
    gap: 4,
  },
  emptyTrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Brand.white,
    borderRadius: 18,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Brand.line,
  },
  emptyIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    flex: 1,
    gap: 3,
  },
  emptyTitle: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13.5,
    color: Brand.navy,
  },
  emptySub: {
    fontFamily: Fonts.body,
    fontSize: 11.5,
    color: Brand.muted,
  },
  trust: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Brand.white,
    borderRadius: 18,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Brand.line,
    marginTop: 14,
  },
  trustItem: {
    flex: 1,
    alignItems: "center",
    gap: 5,
  },
  trustDivider: {
    borderLeftWidth: 1,
    borderLeftColor: Brand.line,
  },
  trustLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10.5,
    color: Brand.inkSoft,
  },
  banner: {
    borderRadius: 22,
    padding: 20,
    marginTop: 18,
    overflow: "hidden",
  },
  bannerBus: {
    position: "absolute",
    right: -18,
    bottom: -14,
  },
  bannerEyebrow: {
    fontFamily: Fonts.bodySemi,
    fontSize: 9,
    letterSpacing: 2.2,
    color: Brand.orangeLight,
  },
  bannerTitle: {
    fontFamily: Fonts.headingBold,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.4,
    color: Brand.white,
    marginTop: 7,
  },
  bannerAccent: {
    color: Brand.orange,
  },
  bannerLine: {
    width: 34,
    height: 3,
    borderRadius: 2,
    backgroundColor: Brand.orange,
    marginVertical: 10,
  },
  bannerSub: {
    fontFamily: Fonts.body,
    fontSize: 10.5,
    color: "rgba(255,255,255,0.7)",
  },
  notification: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 10,
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationText: {
    flex: 1,
    gap: 2,
  },
  notificationTitle: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13.5,
    color: Brand.navy,
  },
  notificationBody: {
    fontFamily: Fonts.body,
    fontSize: 12,
    lineHeight: 17,
    color: Brand.muted,
  },
  notificationTime: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    color: Brand.orangeDark,
    marginTop: 2,
  },
});
