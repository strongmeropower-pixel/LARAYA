import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { TextField } from "@/components/ui/text-field";
import { Brand, Fonts } from "@/constants/brand";
import type { Vehicle, VehicleStatus, VehicleType } from "@/types/booking";

const STATUSES: VehicleStatus[] = ["Disponible", "En ruta", "En mantenimiento"];
const TYPES: VehicleType[] = ["Sedán", "SUV", "Van", "Bus"];
const PLATE_PATTERN = /^[A-Z]{3}-\d{3}$/;

interface VehicleModalProps {
  visible: boolean;
  vehicle: Vehicle | null;
  onClose: () => void;
  onSubmit: (data: Omit<Vehicle, "id">) => void;
}

export function VehicleModal({ visible, vehicle, onClose, onSubmit }: VehicleModalProps) {
  const [plate, setPlate] = useState("");
  const [model, setModel] = useState("");
  const [type, setType] = useState<VehicleType>("Bus");
  const [capacity, setCapacity] = useState("");
  const [status, setStatus] = useState<VehicleStatus>("Disponible");
  const [errors, setErrors] = useState<{ plate?: string; model?: string; capacity?: string }>({});

  useEffect(() => {
    if (!visible) return;
    setPlate(vehicle?.plate ?? "");
    setModel(vehicle?.model ?? "");
    setType(vehicle?.type ?? "Bus");
    setCapacity(vehicle ? String(vehicle.capacity) : "");
    setStatus(vehicle?.status ?? "Disponible");
    setErrors({});
  }, [visible, vehicle]);

  const submit = () => {
    const nextErrors: typeof errors = {};
    if (!PLATE_PATTERN.test(plate.trim())) {
      nextErrors.plate = "Formato válido: AAB-123.";
    }
    if (model.trim().length < 3) {
      nextErrors.model = "Ingresa el modelo del vehículo.";
    }
    const capacityValue = Number.parseInt(capacity, 10);
    if (!Number.isFinite(capacityValue) || capacityValue < 2 || capacityValue > 70) {
      nextErrors.capacity = "Capacidad entre 2 y 70 asientos.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      plate: plate.trim().toUpperCase(),
      model: model.trim(),
      type,
      capacity: capacityValue,
      status,
    });
    onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      title={vehicle ? "Editar vehículo" : "Registrar vehículo"}
      subtitle="Los datos se guardan en este dispositivo"
      onClose={onClose}
      scroll
    >
      <View style={styles.form}>
        <TextField
          label="Placa"
          icon="car-outline"
          placeholder="AAB-127"
          value={plate}
          onChangeText={(value) => {
            setPlate(value.toUpperCase());
            if (errors.plate) setErrors((current) => ({ ...current, plate: undefined }));
          }}
          error={errors.plate}
          autoCapitalize="characters"
          maxLength={7}
        />
        <TextField
          label="Modelo"
          icon="bus-outline"
          placeholder="Marcopolo G7"
          value={model}
          onChangeText={(value) => {
            setModel(value);
            if (errors.model) setErrors((current) => ({ ...current, model: undefined }));
          }}
          error={errors.model}
          autoCapitalize="words"
          maxLength={40}
        />
        
        <View style={styles.statusBlock}>
          <Text style={styles.statusLabel}>Tipo de Vehículo</Text>
          <View style={styles.statusRow}>
            {TYPES.map((item) => {
              const selected = item === type;
              return (
                <Pressable
                  key={item}
                  onPress={() => setType(item)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => [
                    styles.statusChip,
                    selected && styles.statusChipSelected,
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={[styles.statusText, selected && styles.statusTextSelected]}>
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <TextField
          label="Capacidad (asientos)"
          icon="people-outline"
          placeholder="44"
          value={capacity}
          onChangeText={(value) => {
            setCapacity(value.replace(/[^0-9]/g, ""));
            if (errors.capacity) setErrors((current) => ({ ...current, capacity: undefined }));
          }}
          error={errors.capacity}
          keyboardType="number-pad"
          maxLength={2}
        />
        <View style={styles.statusBlock}>
          <Text style={styles.statusLabel}>Estado Operativo</Text>
          <View style={styles.statusRow}>
            {STATUSES.map((item) => {
              const selected = item === status;
              return (
                <Pressable
                  key={item}
                  onPress={() => setStatus(item)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => [
                    styles.statusChip,
                    selected && styles.statusChipSelected,
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={[styles.statusText, selected && styles.statusTextSelected]}>
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <AppButton
          label={vehicle ? "Guardar cambios" : "Registrar vehículo"}
          size="lg"
          onPress={submit}
          style={styles.submit}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 13,
  },
  statusBlock: {
    gap: 8,
  },
  statusLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12.5,
    color: Brand.inkSoft,
  },
  statusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  statusChip: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: Brand.line,
    backgroundColor: "#FBFCFE",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  statusChipSelected: {
    borderColor: Brand.orange,
    backgroundColor: Brand.orangeSoft,
  },
  statusText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11.5,
    color: Brand.inkSoft,
  },
  statusTextSelected: {
    color: Brand.orangeDark,
    fontFamily: Fonts.bodySemi,
  },
  submit: {
    marginTop: 4,
  },
});
