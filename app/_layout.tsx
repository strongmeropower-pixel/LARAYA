import "@/global.css";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts as useInterFonts,
} from "@expo-google-fonts/inter";
import {
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
  useFonts as useMontserratFonts,
} from "@expo-google-fonts/montserrat";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import { Platform, StyleSheet, View } from "react-native";
import "@/lib/_core/nativewind-pressable";
import { ThemeProvider } from "@/lib/theme-provider";
import {
  SafeAreaFrameContext,
  SafeAreaInsetsContext,
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import type { EdgeInsets, Metrics, Rect } from "react-native-safe-area-context";

import { AuthProvider, useAuth } from "@/context/auth-context";
import { BookingProvider } from "@/context/booking-context";
import { Brand } from "@/constants/brand";
import { trpc, createTRPCClient } from "@/lib/trpc";
import { initManusRuntime, subscribeSafeAreaInsets } from "@/lib/_core/manus-runtime";

SplashScreen.preventAutoHideAsync().catch(() => {
  // Splash screen may already be hidden on web.
});

const DEFAULT_WEB_INSETS: EdgeInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const DEFAULT_WEB_FRAME: Rect = { x: 0, y: 0, width: 0, height: 0 };

export const unstable_settings = {
  initialRouteName: "login",
};

function getHomeRouteForRole(role: "client" | "driver" | "admin") {
  if (role === "admin") return "/admin" as const;
  if (role === "driver") return "/driver" as const;
  return "/(tabs)" as const;
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { ready, user } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    const rootSegment = segments[0];
    const inLogin = rootSegment === "login";
    const inOAuth = rootSegment === "oauth";

    if (!user) {
      if (!inLogin && !inOAuth) {
        router.replace("/login");
      }
      return;
    }

    if (inLogin) {
      router.replace(getHomeRouteForRole(user.role));
      return;
    }

    if (user.role === "client" && (rootSegment === "admin" || rootSegment === "driver")) {
      router.replace("/(tabs)");
    } else if (user.role === "driver" && rootSegment !== "driver") {
      router.replace("/driver");
    } else if (user.role === "admin" && rootSegment === "driver") {
      router.replace("/admin");
    }
  }, [ready, user, segments, router]);

  if (!ready) return null;
  return <>{children}</>;
}

export default function RootLayout() {
  const initialInsets = initialWindowMetrics?.insets ?? DEFAULT_WEB_INSETS;
  const initialFrame = initialWindowMetrics?.frame ?? DEFAULT_WEB_FRAME;

  const [insets, setInsets] = useState<EdgeInsets>(initialInsets);
  const [frame, setFrame] = useState<Rect>(initialFrame);

  const [montserratLoaded, montserratError] = useMontserratFonts({
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
  });
  const [interLoaded, interError] = useInterFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const fontsReady = montserratLoaded && interLoaded;
  const fontsFailed = Boolean(montserratError || interError);

  useEffect(() => {
    if (fontsReady || fontsFailed) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsReady, fontsFailed]);

  useEffect(() => {
    initManusRuntime();
  }, []);

  const handleSafeAreaUpdate = useCallback((metrics: Metrics) => {
    setInsets(metrics.insets);
    setFrame(metrics.frame);
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const unsubscribe = subscribeSafeAreaInsets(handleSafeAreaUpdate);
    return () => unsubscribe();
  }, [handleSafeAreaUpdate]);

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );
  const [trpcClient] = useState(() => createTRPCClient());

  const providerInitialMetrics = useMemo(() => {
    const metrics = initialWindowMetrics ?? { insets: initialInsets, frame: initialFrame };
    return {
      ...metrics,
      insets: {
        ...metrics.insets,
        top: Math.max(metrics.insets.top, 16),
        bottom: Math.max(metrics.insets.bottom, 12),
      },
    };
  }, [initialInsets, initialFrame]);

  if (!fontsReady && !fontsFailed) {
    return null;
  }

  const content = (
    <GestureHandlerRootView style={styles.flex}>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <BookingProvider>
              <AuthGate>
                <View style={styles.appFrame}>
                  <View style={styles.appCanvas}>
                    <Stack
                      screenOptions={{
                        headerShown: false,
                        contentStyle: { backgroundColor: Brand.background },
                      }}
                    >
                      <Stack.Screen name="login" />
                      <Stack.Screen name="(tabs)" />
                      <Stack.Screen name="oauth/callback" />
                      <Stack.Screen name="booking/select" />
                      <Stack.Screen name="booking/seats" />
                      <Stack.Screen name="booking/passenger" />
                      <Stack.Screen name="booking/summary" />
                      <Stack.Screen name="booking/confirmation" options={{ gestureEnabled: false }} />
                      <Stack.Screen name="booking/ticket/[id]" />
                      <Stack.Screen name="admin/index" />
                      <Stack.Screen name="admin/fleet" />
                      <Stack.Screen name="driver/index" />
                      <Stack.Screen name="driver/trip/[id]" />
                    </Stack>
                    <StatusBar style="auto" />
                  </View>
                </View>
              </AuthGate>
            </BookingProvider>
          </AuthProvider>
        </QueryClientProvider>
      </trpc.Provider>
    </GestureHandlerRootView>
  );

  const shouldOverrideSafeArea = Platform.OS === "web";

  if (shouldOverrideSafeArea) {
    return (
      <ThemeProvider>
        <SafeAreaProvider initialMetrics={providerInitialMetrics}>
          <SafeAreaFrameContext.Provider value={frame}>
            <SafeAreaInsetsContext.Provider value={insets}>{content}</SafeAreaInsetsContext.Provider>
          </SafeAreaFrameContext.Provider>
        </SafeAreaProvider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <SafeAreaProvider initialMetrics={providerInitialMetrics}>{content}</SafeAreaProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  appFrame: {
    flex: 1,
    alignItems: "center",
    backgroundColor: Brand.navyDeep,
  },
  appCanvas: {
    flex: 1,
    width: "100%",
    maxWidth: 620,
    backgroundColor: Brand.background,
    overflow: "hidden",
  },
});
