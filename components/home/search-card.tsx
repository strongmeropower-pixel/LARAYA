import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { OptionRow } from "@/components/ui/option-row";
import { Brand, Fonts, cardShadow } from "@/constants/brand";
import {
  formatLongDate,
  formatShortDate,
  formatWeekday,
  upcomingDates,
} from "@/lib/booking/format";
import { CITIES } from "@/lib/booking/trips";
import type { SearchParams } from "@/types/booking";

type SheetKind = "origin" | "destination" | "date" | "passengers" | null;

interface SearchCardProps {
  value: SearchParams;
  onChange: (value: SearchParams) => void;
  onSearch: () => void;
}

export function SearchCard({ value, onChange, onSearch }: SearchCardProps) {
  const [sheet, setSheet] = useState<SheetKind>(null);
  const dates = upcomingDates(15);

  const chooseCity = (name: string) => {
    if (sheet === "origin") {
      onChange({
        ...value,
        origin: name,
        destination: name === value.destination ? value.origin : value.destination,
      });
    } else {
      onChange({
        ...value,
        destination: name,
        origin: name === value.origin ? value.destination : value.origin,
      });
    }
    setSheet(null);
  };

  const swap = () => {
    onChange({ ...value, origin: value.destination, destination: value.origin });
  };

  return (
    <>
      <View style={styles.card}>
        <View style={styles.row}>
          <Pressable
            onPress={() => setSheet("origin")}
            accessibilityRole="button"
            accessibilityLabel="Seleccionar origen"
            style={({ pressed }) => [styles.field, pressed && styles.fieldPressed]}
          >
            <View style={styles.fieldIcon}>
              <Ionicons name="location-outline" size={17} color={Brand.orangeDark} />
            </View>
            <View style={styles.fieldText}>
              <Text style={styles.fieldLabel}>Origen</Text>
              <Text style={styles.fieldValue} numberOfLines={1}>
                {value.origin}
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={swap}
            accessibilityRole="button"
            accessibilityLabel="Intercambiar origen y destino"
            style={({ pressed }) => [styles.swap, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="swap-horizontal" size={17} color={Brand.white} />
          </Pressable>

          <Pressable
            onPress={() => setSheet("destination")}
            accessibilityRole="button"
            accessibilityLabel="Seleccionar destino"
            style={({ pressed }) => [styles.field, pressed && styles.fieldPressed]}
          >
            <View style={styles.fieldIcon}>
              <Ionicons name="navigate-outline" size={17} color={Brand.orangeDark} />
            </View>
            <View style={styles.fieldText}>
              <Text style={styles.fieldLabel}>Destino</Text>
              <Text style={styles.fieldValue} numberOfLines={1}>
                {value.destination}
              </Text>
            </View>
          </Pressable>
        </View>

        <View style={styles.row}>
          <Pressable
            onPress={() => setSheet("date")}
            accessibilityRole="button"
            accessibilityLabel="Seleccionar fecha"
            style={({ pressed }) => [styles.field, styles.fieldHalf, pressed && styles.fieldPressed]}
          >
            <View style={styles.fieldIcon}>
              <Ionicons name="calendar-outline" size={17} color={Brand.orangeDark} />
            </View>
            <View style={styles.fieldText}>
              <Text style={styles.fieldLabel}>Fecha</Text>
              <Text style={styles.fieldValue} numberOfLines={1}>
                {formatShortDate(value.date)}
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => setSheet("passengers")}
            accessibilityRole="button"
            accessibilityLabel="Seleccionar pasajeros"
            style={({ pressed }) => [styles.field, styles.fieldHalf, pressed && styles.fieldPressed]}
          >
            <View style={styles.fieldIcon}>
              <Ionicons name="people-outline" size={17} color={Brand.orangeDark} />
            </View>
            <View style={styles.fieldText}>
              <Text style={styles.fieldLabel}>Pasajeros</Text>
              <Text style={styles.fieldValue} numberOfLines={1}>
                {value.passengers} {value.passengers === 1 ? "pasajero" : "pasajeros"}
              </Text>
            </View>
          </Pressable>
        </View>

        <AppButton
          label="Buscar viaje"
          size="lg"
          onPress={onSearch}
          icon={<Ionicons name="search" size={18} color={Brand.navy} />}
        />
      </View>

      <BottomSheet
        visible={sheet === "origin" || sheet === "destination"}
        title={sheet === "origin" ? "¿Desde dónde viajas?" : "¿A dónde quieres ir?"}
        subtitle="Selecciona la ciudad de tu ruta"
        onClose={() => setSheet(null)}
        scroll
      >
        {CITIES.filter((city) =>
          sheet === "origin" ? city.name !== value.destination : city.name !== value.origin,
        ).map((city) => (
          <OptionRow
            key={city.id}
            icon="location-outline"
            label={city.name}
            description={city.state}
            selected={
              sheet === "origin" ? city.name === value.origin : city.name === value.destination
            }
            onPress={() => chooseCity(city.name)}
          />
        ))}
      </BottomSheet>

      <BottomSheet
        visible={sheet === "date"}
        title="Fecha del viaje"
        subtitle="Elige el día en que quieres salir"
        onClose={() => setSheet(null)}
        scroll
      >
        {dates.map((date, index) => (
          <OptionRow
            key={date}
            icon="calendar-outline"
            label={`${formatWeekday(date)} ${formatLongDate(date)}`}
            description={index === 0 ? "Hoy" : index === 1 ? "Mañana" : "Disponible"}
            selected={date === value.date}
            onPress={() => {
              onChange({ ...value, date });
              setSheet(null);
            }}
          />
        ))}
      </BottomSheet>

      <BottomSheet
        visible={sheet === "passengers"}
        title="Pasajeros"
        subtitle="Puedes reservar hasta 4 asientos por compra"
        onClose={() => setSheet(null)}
      >
        <View style={styles.stepper}>
          <Pressable
            onPress={() =>
              onChange({ ...value, passengers: Math.max(1, value.passengers - 1) })
            }
            accessibilityRole="button"
            accessibilityLabel="Quitar pasajero"
            style={({ pressed }) => [
              styles.stepButton,
              value.passengers === 1 && styles.stepDisabled,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Ionicons name="remove" size={22} color={Brand.navy} />
          </Pressable>
          <View style={styles.stepValue}>
            <Text style={styles.stepNumber}>{value.passengers}</Text>
            <Text style={styles.stepLabel}>
              {value.passengers === 1 ? "pasajero" : "pasajeros"}
            </Text>
          </View>
          <Pressable
            onPress={() =>
              onChange({ ...value, passengers: Math.min(4, value.passengers + 1) })
            }
            accessibilityRole="button"
            accessibilityLabel="Agregar pasajero"
            style={({ pressed }) => [
              styles.stepButton,
              value.passengers === 4 && styles.stepDisabled,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Ionicons name="add" size={22} color={Brand.navy} />
          </Pressable>
        </View>
        <AppButton label="Listo" onPress={() => setSheet(null)} style={styles.doneButton} />
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.white,
    borderRadius: 22,
    padding: 14,
    gap: 10,
    ...cardShadow,
  },
  row: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 8,
  },
  field: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    minHeight: 58,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Brand.line,
    backgroundColor: "#FBFCFE",
  },
  fieldHalf: {
    minHeight: 54,
  },
  fieldPressed: {
    backgroundColor: "#F3F6FB",
  },
  fieldIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: Brand.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  fieldText: {
    flex: 1,
    gap: 2,
  },
  fieldLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 9.5,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: Brand.muted,
  },
  fieldValue: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Brand.navy,
  },
  swap: {
    alignSelf: "center",
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Brand.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
    paddingHorizontal: 8,
  },
  stepButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: Brand.lineStrong,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Brand.white,
  },
  stepDisabled: {
    opacity: 0.35,
  },
  stepValue: {
    alignItems: "center",
    gap: 2,
  },
  stepNumber: {
    fontFamily: Fonts.heading,
    fontSize: 44,
    color: Brand.orangeDark,
    lineHeight: 50,
  },
  stepLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Brand.muted,
  },
  doneButton: {
    marginTop: 8,
  },
});
