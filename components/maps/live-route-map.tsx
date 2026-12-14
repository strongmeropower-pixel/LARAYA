import Ionicons from "@expo/vector-icons/Ionicons";
import { useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { Brand, Fonts, softShadow } from "@/constants/brand";

export interface FleetMapUnit {
  id: string;
  plate: string;
  model: string;
  status: string;
  lat?: number;
  lng?: number;
  x?: number;
  y?: number;
}

interface DriverMapProps {
  mode: "driver";
  origin: string;
  destination: string;
  vehicleLabel: string;
  isLive: boolean;
  isCompleted?: boolean;
  onStartTrip?: () => void;
  onFinishTrip?: () => void;
}

interface AdminMapProps {
  mode: "admin";
  units: FleetMapUnit[];
}

type LiveRouteMapProps = DriverMapProps | AdminMapProps;

// Real Venezuela coordinates (Maracaibo, Barquisimeto, Valencia, Caracas, San Cristóbal, Puerto La Cruz)
const VZLA_UNIT_COORDS: [number, number][] = [
  [10.6427, -71.6125], // Maracaibo
  [10.0678, -69.3474], // Barquisimeto
  [10.162, -68.0077],  // Valencia
  [10.4806, -66.9036], // Caracas
  [7.7669, -72.225],   // San Cristóbal
  [10.2138, -64.6328], // Puerto La Cruz
];

function buildLeafletHtml(props: LiveRouteMapProps): string {
  const isDriver = props.mode === "driver";
  const isLive = isDriver && props.isLive;
  const isCompleted = isDriver && Boolean(props.isCompleted);

  const driverRouteJson = JSON.stringify([
    [10.6427, -71.6125],
    [10.52, -71.25],
    [10.35, -70.65],
    [10.0678, -69.3474],
    [10.162, -68.0077],
    [10.4806, -66.9036],
  ]);

  const adminUnitsJson =
    props.mode === "admin"
      ? JSON.stringify(
          props.units.slice(0, 6).map((u, idx) => ({
            plate: u.plate,
            model: u.model,
            status: u.status,
            lat: u.lat ?? VZLA_UNIT_COORDS[idx % VZLA_UNIT_COORDS.length][0],
            lng: u.lng ?? VZLA_UNIT_COORDS[idx % VZLA_UNIT_COORDS.length][1],
          })),
        )
      : "[]";

  const originLabel = isDriver ? JSON.stringify(props.origin) : '""';
  const destLabel = isDriver ? JSON.stringify(props.destination) : '""';
  const vehicleLabel = isDriver ? JSON.stringify(props.vehicleLabel) : '""';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { height: 100%; width: 100%; margin: 0; padding: 0; background: #081C36; }
    .leaflet-control-attribution { font-size: 9px !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const map = L.map('map', { zoomControl: true }).setView([10.3, -69.2], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    const isDriver = ${isDriver ? "true" : "false"};
    if (isDriver) {
      const route = ${driverRouteJson};
      const poly = L.polyline(route, { color: '#F58220', weight: 5, opacity: 0.9 }).addTo(map);
      map.fitBounds(poly.getBounds(), { padding: [24, 24] });

      L.circleMarker(route[0], { radius: 7, color: '#071A33', fillColor: '#FFFFFF', fillOpacity: 1, weight: 3 })
        .bindPopup('<b>Origen:</b> ' + ${originLabel}).addTo(map);
      L.circleMarker(route[route.length - 1], { radius: 8, color: '#FFFFFF', fillColor: '#16A34A', fillOpacity: 1, weight: 3 })
        .bindPopup('<b>Destino:</b> ' + ${destLabel}).addTo(map);

      const startIdx = ${isCompleted ? "route.length - 1" : "0"};
      const vehicleMarker = L.circleMarker(route[startIdx], {
        radius: 9,
        color: '#FFFFFF',
        fillColor: '#F58220',
        fillOpacity: 1,
        weight: 3
      }).bindPopup('<b>Unidad:</b> ' + ${vehicleLabel}).addTo(map);

      if (${isLive ? "true" : "false"}) {
        let idx = 0;
        setInterval(() => {
          idx = (idx + 1) % route.length;
          vehicleMarker.setLatLng(route[idx]);
        }, 1800);
      }
    } else {
      const units = ${adminUnitsJson};
      const bounds = [];
      units.forEach((u) => {
        const active = u.status === 'En ruta';
        const color = active ? '#16A34A' : '#F58220';
        const m = L.circleMarker([u.lat, u.lng], {
          radius: active ? 9 : 7,
          color: '#FFFFFF',
          fillColor: color,
          fillOpacity: 0.95,
          weight: 2.5
        }).bindPopup('<b>' + u.plate + '</b><br/>' + u.model + '<br/>Estado: ' + u.status).addTo(map);
        bounds.push([u.lat, u.lng]);
      });
      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [28, 28] });
      }
    }
  </script>
</body>
</html>`;
}

export function LiveRouteMap(props: LiveRouteMapProps) {
  const isDriverLive = props.mode === "driver" && props.isLive;
  const html = useMemo(() => buildLeafletHtml(props), [props]);

  return (
    <View style={styles.card}>
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <View
            style={[
              styles.liveDot,
              {
                backgroundColor:
                  props.mode === "admin" || isDriverLive ? Brand.success : Brand.orange,
              },
            ]}
          />
          <Text style={styles.topTitle}>
            {props.mode === "admin"
              ? "Mapa Real (OpenStreetMap) · Flota"
              : isDriverLive
                ? "Navegación GPS en vivo"
                : props.isCompleted
                  ? "Ruta completada"
                  : "Mapa de Ruta (OpenStreetMap)"}
          </Text>
        </View>
        <View style={styles.gpsBadge}>
          <Ionicons name="navigate" size={12} color={Brand.orangeLight} />
          <Text style={styles.gpsBadgeText}>
            {props.mode === "admin"
              ? `${props.units.filter((u) => u.status === "En ruta").length} en ruta`
              : isDriverLive
                ? "68 km/h · GPS OK"
                : "OSM · Libre"}
          </Text>
        </View>
      </View>

      <View style={styles.mapFrame}>
        {Platform.OS === "web" ? (
          <iframe
            title="Mapa OpenStreetMap La Raya Express"
            srcDoc={html}
            style={{ width: "100%", height: 240, border: "none", display: "block" }}
          />
        ) : (
          <View style={styles.nativeFallback}>
            <Ionicons name="map-outline" size={28} color={Brand.orangeLight} />
            <Text style={styles.nativeFallbackText}>
              Mapa OpenStreetMap activo en versión Web
            </Text>
          </View>
        )}
      </View>

      {props.mode === "driver" && !props.isCompleted && (
        <View style={styles.driverActionRow}>
          {!props.isLive ? (
            <Pressable
              onPress={props.onStartTrip}
              accessibilityRole="button"
              style={({ pressed }) => [styles.startBtn, pressed && { opacity: 0.88 }]}
            >
              <Ionicons name="play" size={18} color={Brand.navy} />
              <Text style={styles.startBtnText}>Iniciar viaje</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={props.onFinishTrip}
              accessibilityRole="button"
              style={({ pressed }) => [styles.finishBtn, pressed && { opacity: 0.88 }]}
            >
              <Ionicons name="stop-circle-outline" size={18} color={Brand.white} />
              <Text style={styles.finishBtnText}>Terminar viaje</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.navy,
    borderRadius: 20,
    padding: 14,
    gap: 10,
    ...softShadow,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  topLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  topTitle: {
    color: Brand.white,
    fontFamily: Fonts.headingBold,
    fontSize: 13,
  },
  gpsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  gpsBadgeText: {
    color: Brand.orangeLight,
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
  },
  mapFrame: {
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#081C36",
    height: 240,
  },
  nativeFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nativeFallbackText: {
    color: Brand.white,
    fontFamily: Fonts.body,
    fontSize: 12,
  },
  driverActionRow: {
    marginTop: 2,
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Brand.orange,
    paddingVertical: 13,
    borderRadius: 14,
  },
  startBtnText: {
    color: Brand.navy,
    fontFamily: Fonts.headingBold,
    fontSize: 15,
  },
  finishBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Brand.danger,
    paddingVertical: 13,
    borderRadius: 14,
  },
  finishBtnText: {
    color: Brand.white,
    fontFamily: Fonts.headingBold,
    fontSize: 15,
  },
});
