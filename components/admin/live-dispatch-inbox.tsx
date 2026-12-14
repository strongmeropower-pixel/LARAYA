import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Brand, Fonts, softShadow } from "@/constants/brand";
import { useBooking } from "@/context/booking-context";
import { formatLongDate } from "@/lib/booking/format";

export function LiveDispatchInbox() {
  const { dispatchRequests, dispatchToDriver, rejectDispatchRequest } = useBooking();

  const pending = dispatchRequests.filter((r) => r.status === "Pendiente de despacho");

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.pulseBadge}>
            <Ionicons name="radio-outline" size={16} color={Brand.orange} />
          </View>
          <View>
            <Text style={styles.title}>Bandeja de Despacho en Vivo</Text>
            <Text style={styles.sub}>
              {pending.length > 0
                ? `${pending.length} solicitud(es) esperando validación de fecha`
                : "Sin solicitudes pendientes"}
            </Text>
          </View>
        </View>
        {pending.length > 0 && (
          <View style={styles.countPill}>
            <Text style={styles.countText}>{pending.length} NUEVA</Text>
          </View>
        )}
      </View>

      <View style={styles.list}>
        {dispatchRequests.map((req) => (
          <View key={req.id} style={styles.item}>
            <View style={styles.rowBetween}>
              <Text style={styles.code}>{req.reservationCode}</Text>
              <Text style={styles.price}>${req.totalUsd.toFixed(2)} USD</Text>
            </View>

            <Text style={styles.route}>
              {req.trip.origin} → {req.trip.destination}
            </Text>

            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={13} color={Brand.muted} />
              <Text style={styles.metaText}>
                {formatLongDate(req.trip.date)} · {req.trip.departure}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <Ionicons name="car-sport-outline" size={13} color={Brand.orangeDark} />
              <Text style={styles.metaText}>
                Unidad cercana: {req.vehicle.plate} · {req.vehicle.model}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <Ionicons name="person-outline" size={13} color={Brand.muted} />
              <Text style={styles.metaText}>
                {req.clientName} · {req.passengersCount} pasajero(s)
              </Text>
            </View>

            {req.status === "Pendiente de despacho" ? (
              <View style={styles.actions}>
                <Pressable
                  onPress={() => rejectDispatchRequest(req.id)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.rejectBtn, pressed && { opacity: 0.8 }]}
                >
                  <Text style={styles.rejectText}>Sin fecha</Text>
                </Pressable>
                <Pressable
                  onPress={() => dispatchToDriver(req.id, "Luis Rodríguez")}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.sendBtn, pressed && { opacity: 0.88 }]}
                >
                  <Ionicons name="send" size={14} color={Brand.navy} />
                  <Text style={styles.sendText}>Enviar al Conductor</Text>
                </Pressable>
              </View>
            ) : (
              <View
                style={[
                  styles.statusBanner,
                  req.status === "Enviado al conductor"
                    ? styles.statusSent
                    : styles.statusRejected,
                ]}
              >
                <Ionicons
                  name={
                    req.status === "Enviado al conductor"
                      ? "checkmark-circle"
                      : "close-circle"
                  }
                  size={15}
                  color={
                    req.status === "Enviado al conductor" ? Brand.success : Brand.danger
                  }
                />
                <Text
                  style={[
                    styles.statusBannerText,
                    {
                      color:
                        req.status === "Enviado al conductor"
                          ? Brand.success
                          : Brand.danger,
                    },
                  ]}
                >
                  {req.status === "Enviado al conductor"
                    ? `Enviado a ${req.assignedDriverName ?? "Conductor"} · Esperando aceptación`
                    : "Fecha no disponible · Solicitud rechazada"}
                </Text>
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: Brand.orange,
    gap: 12,
    ...softShadow,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  pulseBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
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
  countPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: Brand.orange,
  },
  countText: {
    color: Brand.navy,
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
  },
  list: {
    gap: 12,
  },
  item: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.line,
    gap: 6,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  code: {
    color: Brand.orangeDark,
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
  },
  price: {
    color: Brand.navy,
    fontFamily: Fonts.headingBold,
    fontSize: 14,
  },
  route: {
    color: Brand.navy,
    fontFamily: Fonts.headingBold,
    fontSize: 15,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    color: Brand.muted,
    fontFamily: Fonts.body,
    fontSize: 12,
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  rejectBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: Brand.line,
    alignItems: "center",
    justifyContent: "center",
  },
  rejectText: {
    color: Brand.danger,
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
  },
  sendBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Brand.orange,
  },
  sendText: {
    color: Brand.navy,
    fontFamily: Fonts.headingBold,
    fontSize: 13,
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  statusSent: {
    backgroundColor: Brand.successSoft,
  },
  statusRejected: {
    backgroundColor: "#FDECEC",
  },
  statusBannerText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
    flex: 1,
  },
});
