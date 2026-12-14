import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Brand, Fonts, softShadow } from "@/constants/brand";
import { getSeatRows } from "@/lib/booking/seats";
import type { SeatFloor } from "@/types/booking";

interface SeatMapProps {
  floor: SeatFloor;
  selected: string[];
  taken: string[];
  onToggle: (seat: string) => void;
}

export function SeatMap({ floor, selected, taken, onToggle }: SeatMapProps) {
  const rows = getSeatRows(floor);

  return (
    <View style={styles.bus}>
      <View style={styles.frontRow}>
        <Text style={styles.frontLabel}>Frente del autobús</Text>
        <View style={styles.driver}>
          <Ionicons name="speedometer-outline" size={17} color={Brand.white} />
        </View>
      </View>
      <View style={styles.cabin}>
        {rows.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={styles.row}>
            {row.map((seat, index) => {
              const isTaken = taken.includes(seat);
              const isSelected = selected.includes(seat);
              return (
                <View key={seat} style={index === 2 ? styles.aisleSeat : undefined}>
                  <Pressable
                    disabled={isTaken}
                    onPress={() => onToggle(seat)}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: isTaken, selected: isSelected }}
                    accessibilityLabel={`Asiento ${seat} ${isTaken ? "ocupado" : isSelected ? "seleccionado" : "disponible"}`}
                    style={({ pressed }) => [
                      styles.seat,
                      isTaken && styles.seatTaken,
                      isSelected && styles.seatSelected,
                      pressed && !isTaken && { opacity: 0.75 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.seatNumber,
                        isTaken && styles.seatNumberTaken,
                        isSelected && styles.seatNumberSelected,
                      ]}
                    >
                      {seat}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </View>
      <View style={styles.rear}>
        <View style={styles.rearLine} />
        <Text style={styles.rearLabel}>Pasillo central · {floor.label}</Text>
        <View style={styles.rearLine} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bus: {
    backgroundColor: Brand.white,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: "#E1E7F0",
    paddingHorizontal: 18,
    paddingVertical: 16,
    ...softShadow,
  },
  frontRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Brand.line,
    marginBottom: 16,
  },
  frontLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: Brand.muted,
  },
  driver: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Brand.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  cabin: {
    alignSelf: "center",
    gap: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  aisleSeat: {
    marginLeft: 22,
  },
  seat: {
    width: 42,
    height: 42,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#D7DFEB",
    backgroundColor: Brand.white,
    alignItems: "center",
    justifyContent: "center",
  },
  seatTaken: {
    backgroundColor: "#E9EDF3",
    borderColor: "#E9EDF3",
  },
  seatSelected: {
    backgroundColor: Brand.orange,
    borderColor: Brand.orange,
  },
  seatNumber: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12.5,
    color: Brand.navy,
  },
  seatNumberTaken: {
    color: "#A4B0C1",
  },
  seatNumberSelected: {
    color: Brand.navy,
    fontFamily: Fonts.bodyBold,
  },
  rear: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 18,
  },
  rearLine: {
    flex: 1,
    height: 1,
    backgroundColor: Brand.line,
  },
  rearLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9.5,
    color: Brand.muted,
  },
});
