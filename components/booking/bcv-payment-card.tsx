import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Brand, Fonts } from "@/constants/brand";
import {
  calculateDepositBreakdown,
  convertUsdToVesBcv,
  type DepositPercent,
} from "@/shared/booking-engine";

const DEPOSIT_OPTIONS: DepositPercent[] = [30, 50, 100];
const DEFAULT_BCV_RATE = 52.3456;

interface BcvPaymentCardProps {
  totalUsd: number;
  bcvRate?: number;
}

export function BcvPaymentCard({
  totalUsd,
  bcvRate = DEFAULT_BCV_RATE,
}: BcvPaymentCardProps) {
  const [depositPercent, setDepositPercent] = useState<DepositPercent>(50);

  const breakdown = calculateDepositBreakdown(totalUsd, depositPercent);
  const depositBcv = convertUsdToVesBcv(breakdown.depositUsd, bcvRate);
  const totalBcv = convertUsdToVesBcv(breakdown.totalUsd, bcvRate);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerTitleWrap}>
          <Ionicons name="swap-horizontal-outline" size={16} color={Brand.orangeDark} />
          <Text style={styles.title}>Abono y conversión BCV</Text>
        </View>
        <View style={styles.rateBadge}>
          <Text style={styles.rateText}>BCV {depositBcv.exchangeRateBcv} Bs/$</Text>
        </View>
      </View>

      <Text style={styles.subtitle}>
        El pago ingresa directo a cuentas de La Raya Express (0% intermediación).
      </Text>

      <View style={styles.pillsRow}>
        {DEPOSIT_OPTIONS.map((pct) => {
          const active = depositPercent === pct;
          return (
            <Pressable
              key={pct}
              onPress={() => setDepositPercent(pct)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[styles.pill, active && styles.pillActive]}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>
                Abono {pct}%
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.rows}>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Abono hoy ({depositPercent}%)</Text>
          <View style={styles.amountCol}>
            <Text style={styles.amountUsd}>${breakdown.depositUsd} USD</Text>
            <Text style={styles.amountVes}>Bs. {depositBcv.amountVes}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Saldo pendiente al finalizar</Text>
          <Text style={styles.balanceUsd}>${breakdown.balanceDueUsd} USD</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Equivalente total en Bolívares</Text>
          <Text style={styles.totalVes}>Bs. {totalBcv.amountVes}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 14,
    padding: 16,
    borderRadius: 18,
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: Brand.line,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  headerTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  title: {
    color: Brand.navy,
    fontFamily: Fonts.headingBold,
    fontSize: 14,
  },
  rateBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: Brand.orangeSoft,
  },
  rateText: {
    color: Brand.orangeDark,
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
  },
  subtitle: {
    color: Brand.muted,
    fontFamily: Fonts.body,
    fontSize: 12,
    lineHeight: 17,
  },
  pillsRow: {
    flexDirection: "row",
    gap: 8,
  },
  pill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.line,
    alignItems: "center",
  },
  pillActive: {
    backgroundColor: Brand.navy,
    borderColor: Brand.navy,
  },
  pillText: {
    color: Brand.navy,
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
  },
  pillTextActive: {
    color: Brand.white,
  },
  rows: {
    gap: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowLabel: {
    color: Brand.muted,
    fontFamily: Fonts.body,
    fontSize: 12,
  },
  amountCol: {
    alignItems: "flex-end",
  },
  amountUsd: {
    color: Brand.navy,
    fontFamily: Fonts.headingBold,
    fontSize: 15,
  },
  amountVes: {
    color: Brand.orangeDark,
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
  },
  divider: {
    height: 1,
    backgroundColor: Brand.line,
  },
  balanceUsd: {
    color: Brand.navy,
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
  },
  totalVes: {
    color: Brand.muted,
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
  },
});
