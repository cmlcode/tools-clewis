// src/features/bar/paths.ts
// The main paths.ts only knows where the bar section starts (paths.bar).
// Everything below that is decided here.
import { paths } from "@/routes/paths";

const home = paths.bar;

export const barPaths = {
  home, // the bar page
  newDrink: `${home}/drinks/new`,
  drink: `${home}/drinks/:id`, // route pattern
  editDrink: `${home}/drinks/:id/edit`, // route pattern
} as const;

export const drinkLink = (id: number) => `${home}/drinks/${id}`;
export const editDrinkLink = (id: number) => `${drinkLink(id)}/edit`;
