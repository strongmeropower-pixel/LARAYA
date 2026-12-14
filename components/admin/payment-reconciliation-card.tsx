import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Brand, Fonts, softShadow } from "@/constants/brand";
import {
  calculateTripNetProfitUsd,
  convertUsdToVesBcv,
} from "@/shared/booking-engine";

interface PendingPaymentItem {
  id: string;
  bookingCode: string;
  clientName: string;
  method: "Pago Móvil" | "Zelle" | "Binance USDT" | "Transferencia";
  reference: string;
  amountUsd: number;
  bcvRate: number;
  expenses: {
    fuelUsd: number;
    tollsUsd: number;
    perDiemUsd: number;
  };
  status: "PENDING" | "APPROVED" | "REJECTED";
}

const INITIAL_PAYMENTS: PendingPaymentItem[] = [
  {
    id: "pay-1",
    bookingCode: "LR-8841",
    clientName: "Corporación Andina C.A.",
    method: "Pago Móvil",
    reference: "REF-01948271",
    amountUsd: 180,
    bcvRate: 52.3456,
    expenses: { fuelUsd: 28, tollsUsd: 6.5, perDiemUsd: 20 },
    status: "PENDING",
  },
  {
    id: "pay-2",
    bookingCode: "LR-8845",
    clientName: "Juan Pérez García",
    method: "Zelle",
    reference: "ZLL-992014",
    amountUsd: 95,
    bcvRate: 52.3456,
    expenses: { fuelUsd: 14, tollsUsd: 3, perDiemUsd: 10 },
    status: "PENDING",
  },
];

export function PaymentReconciliationCard() {
  const [items, setItems] = useState<PendingPaymentItem[]>(INITIAL_PAYMENTS);

  const handleDecision = (id: string, decision: "APPROVED" | "REJECTED") => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: decision } : item)),
    );
  };

  const pendingCount = items.filter((i) => i.status === "PENDING").length;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Conciliación BCV y Rentabilidad</Text>
          <Text style={styles.sub}>
            {pendingCount > 0
              ? `${pendingCount} comprobante(s) por verificar`
              : "Todos los comprobantes conciliados"}
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>0% comisión</Text>
        </View>
      </View>

      <View style={styles.list}>
        {items.map((item) => {
          const bcv = convertUsdToVesBcv(item.amountUsd, item.bcvRate);
          const netProfit = calculateTripNetProfitUsd(item.amountUsd, item.expenses);

          return (
            <View key={item.id} style={styles.itemCard}>
              <View style={styles.itemTop}>
                <View style={styles.itemInfo}>
                  <Text style={styles.code}>
                    {item.bookingCode} · {item.method}
                  </Text>
                  <Text style={styles.client}>{item.clientName}</Text>
                  <Text style={styles.ref}>Ref: {item.reference}</Text>
                </View>
                <View style={styles.amounts}>
                  <Text style={styles.usd}>${bcv.amountUsd} USD</Text>
                  <Text style={styles.ves}>Bs. {bcv.amountVes}</Text>
                </View>
              </View>

              <View style={styles.profitRow}>
                <Text style={styles.profitLabel}>Ganancia neta estimada</Text>
                <Text style={styles.profitValue}>${netProfit} USD</Text>
              </View>

              {item.status === "PENDING" ? (
                <View style={styles.actions}>
                  <Pressable
                    onPress={() => handleDecision(item.id, "REJECTED")}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.btnReject,
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <Ionicons name="close-outline" size={16} color={Brand.danger} />
                    <Text style={styles.btnRejectText}>Rechazar</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleDecision(item.id, "APPROVED")}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.btnApprove,
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <Ionicons name="checkmark-outline" size={16} color={Brand.white} />
                    <Text style={styles.btnApproveText}>Aprobar pago</Text>
                  </Pressable>
                </View>
              ) : (
                <View
                  style={[
                    styles.statusPill,
                    item.status === "APPROVED"
                      ? styles.statusApproved
                      : styles.statusRejected,
                  ]}
                >
                  <Ionicons
                    name={
                      item.status === "APPROVED"
                        ? "checkmark-circle-outline"
                        : "alert-circle-outline"
                    }
                    size={14}
                    color={item.status === "APPROVED" ? Brand.success : Brand.danger}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color:
                          item.status === "APPROVED" ? Brand.success : Brand.danger,
                      },
                    ]}
                  >
                    {item.status === "APPROVED"
                      ? "Pago aprobado · Reserva confirmada"
                      : "Comprobante rechazado · Fechas liberadas"}
                  </Text>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Brand.line,
    gap: 14,
    ...softShadow,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  title: {
    color: Brand.navy,
    fontFamily: Fonts.headingBold,
    fontSize: 15,
  },
  sub: {
    color: Brand.muted,
    fontFamily: Fonts.body,
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: Brand.orangeSoft,
  },
  badgeText: {
    color: Brand.orangeDark,
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
  },
  list: {
    gap: 12,
  },
  itemCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.line,
    gap: 10,
  },
  itemTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  code: {
    color: Brand.orangeDark,
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
  },
  client: {
    color: Brand.navy,
    fontFamily: Fonts.headingSemi,
    fontSize: 14,
  },
  ref: {
    color: Brand.muted,
    fontFamily: Fonts.body,
    fontSize: 11,
  },
  amounts: {
    alignItems: "flex-end",
  },
  usd: {
    color: Brand.navy,
    fontFamily: Fonts.headingBold,
    fontSize: 14,
  },
  ves: {
    color: Brand.muted,
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
  },
  profitRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Brand.line,
  },
  profitLabel: {
    color: Brand.muted,
    fontFamily: Fonts.body,
    fontSize: 12,
  },
  profitValue: {
    color: Brand.success,
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  btnReject: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: Brand.line,
  },
  btnRejectText: {
    color: Brand.danger,
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
  },
  btnApprove: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: Brand.navy,
  },
  btnApproveText: {
    color: Brand.white,
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  statusApproved: {
    backgroundColor: Brand.successSoft,
  },
  statusRejected: {
    backgroundColor: "#FDECEC",
  },
  statusText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
  },
});
