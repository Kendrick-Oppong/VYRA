import type Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

interface TabItem {
  name: string;
  label: string;
  defaultIcon: IoniconName;
  selectedIcon: IoniconName;
  sfDefault: string;
  sfSelected: string;
}

export const TABS = [
  {
    name: "home",
    label: "Home",
    defaultIcon: "home-outline",
    selectedIcon: "home",
    sfDefault: "house",
    sfSelected: "house.fill",
  },
  {
    name: "explore",
    label: "Explore",
    defaultIcon: "compass-outline",
    selectedIcon: "compass",
    sfDefault: "safari",
    sfSelected: "safari.fill",
  },
  {
    name: "library",
    label: "Library",
    defaultIcon: "library-outline",
    selectedIcon: "library",
    sfDefault: "books.vertical",
    sfSelected: "books.vertical.fill",
  },
  {
    name: "profile",
    label: "Profile",
    defaultIcon: "person-circle-outline",
    selectedIcon: "person-circle",
    sfDefault: "person.crop.circle",
    sfSelected: "person.crop.circle.fill",
  },
] as const satisfies readonly TabItem[];
