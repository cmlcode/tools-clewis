// src/features/bar/routes.tsx
// The bar section's routes. The main router just spreads this in:  ...barRoutes
import type { RouteObject } from "react-router-dom";
import { guard } from "@/lib/auth";
import { barPaths } from "./paths";
import { BarPage } from "./BarPage";
import { DrinkPage } from "./DrinkPage";
import { AddDrinkPage } from "./AddDrinkPage";

export const barRoutes: RouteObject[] = [
  { path: barPaths.home, element: <BarPage /> },
  { path: barPaths.newDrink, loader: guard("admin", "manager"), element: <AddDrinkPage/> },
  { path: barPaths.editDrink, loader: guard("admin", "manager"), element: <AddDrinkPage/> },
  { path: barPaths.drink, element: <DrinkPage /> },
];
