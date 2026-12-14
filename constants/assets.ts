import type { ImageSourcePropType } from "react-native";

import { getRouteConfig } from "@/lib/booking/trips";

export const IMAGES = {
  hero: require("../assets/images/hero-bus.jpg") as ImageSourcePropType,
  passenger: require("../assets/images/passenger.jpg") as ImageSourcePropType,
  routes: {
    maracaibo: require("../assets/images/routes/maracaibo.jpg") as ImageSourcePropType,
    caracas: require("../assets/images/routes/caracas.jpg") as ImageSourcePropType,
    valencia: require("../assets/images/routes/valencia.jpg") as ImageSourcePropType,
    barquisimeto: require("../assets/images/routes/barquisimeto.jpg") as ImageSourcePropType,
  },
};

export interface PopularRoute {
  id: string;
  origin: string;
  destination: string;
  image: ImageSourcePropType;
  fromPrice: number;
  tagline: string;
}

export const POPULAR_ROUTES: PopularRoute[] = [
  {
    id: "maracaibo-maicao",
    origin: "Maracaibo",
    destination: "Maicao",
    image: IMAGES.routes.maracaibo,
    fromPrice: getRouteConfig("Maracaibo", "Maicao").executive,
    tagline: "Frontera sin filas",
  },
  {
    id: "caracas-maracaibo",
    origin: "Caracas",
    destination: "Maracaibo",
    image: IMAGES.routes.caracas,
    fromPrice: getRouteConfig("Caracas", "Maracaibo").executive,
    tagline: "Directo al Zulia",
  },
  {
    id: "valencia-maracaibo",
    origin: "Valencia",
    destination: "Maracaibo",
    image: IMAGES.routes.valencia,
    fromPrice: getRouteConfig("Valencia", "Maracaibo").executive,
    tagline: "Viaje nocturno",
  },
  {
    id: "barquisimeto-caracas",
    origin: "Barquisimeto",
    destination: "Caracas",
    image: IMAGES.routes.barquisimeto,
    fromPrice: getRouteConfig("Barquisimeto", "Caracas").executive,
    tagline: "Llegada temprano",
  },
  {
    id: "maracaibo-caracas",
    origin: "Maracaibo",
    destination: "Caracas",
    image: IMAGES.routes.maracaibo,
    fromPrice: getRouteConfig("Maracaibo", "Caracas").executive,
    tagline: "Conexión nacional",
  },
  {
    id: "caracas-barquisimeto",
    origin: "Caracas",
    destination: "Barquisimeto",
    image: IMAGES.routes.caracas,
    fromPrice: getRouteConfig("Caracas", "Barquisimeto").executive,
    tagline: "Ruta del centro",
  },
];
