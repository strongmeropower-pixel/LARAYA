import type { ReactNode } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Brand, MAX_WIDTH } from "@/constants/brand";

interface AppScreenProps {
  children: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  footer?: ReactNode;
}

export function AppScreen({ children, scroll = true, style, contentStyle, footer }: AppScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomPadding = footer ? 24 : Math.max(insets.bottom, 24);

  return (
    <View style={[styles.root, style]}>
      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={{ paddingBottom: bottomPadding }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.inner, contentStyle]}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[styles.inner, styles.flex, contentStyle]}>{children}</View>
      )}
      {footer}
    </View>
  );
}

interface BottomBarProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function BottomBar({ children, style }: BottomBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 14) }, style]}>
      <View style={styles.bottomBarInner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  scroll: {
    flex: 1,
  },
  inner: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    alignSelf: "center",
  },
  flex: {
    flex: 1,
  },
  bottomBar: {
    backgroundColor: Brand.white,
    borderTopWidth: 1,
    borderTopColor: Brand.line,
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  bottomBarInner: {
    width: "100%",
    maxWidth: MAX_WIDTH - 40,
    alignSelf: "center",
    gap: 8,
  },
});
