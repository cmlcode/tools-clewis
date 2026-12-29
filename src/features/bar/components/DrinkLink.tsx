// src/features/bar/components/DrinkLink.tsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listDrinks } from "../api";
import { drinkHref } from "../lib/lineage";
import type { Drink } from "../types";

let cache: Promise<Drink[]> | null = null;

export function getDrinksCache(): Promise<Drink[]> {
  if (!cache) {
    cache = listDrinks().catch(() => {
      cache = null; // let the next render try again
      return [] as Drink[];
    });
  }
  return cache;
}

const norm = (s: string) => s.trim().toLowerCase();

interface DrinkLinkProps {
  name: string;
  /** When provided, opens the drink in a popup instead of navigating. */
  onSelectDrink?: (drinkId: Drink["id"]) => void;
  className?: string;
}

export function DrinkLink({ name, onSelectDrink, className = "drink-link" }: DrinkLinkProps) {
  const [match, setMatch] = useState<Drink | null>(null);

  useEffect(() => {
    let cancelled = false;
    getDrinksCache().then((list) => {
      if (!cancelled) {
        setMatch(list.find((r) => norm(r.name) === norm(name)) ?? null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [name]);

  if (!match) return <>{name}</>;

	if (onSelectDrink) {
		return (
			<a
				href={drinkHref(match.id)}
				className={className}
				title="View drink"
				onClick={(e) => {
					if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
					e.preventDefault();
					onSelectDrink(match.id);
				}}
			>
				{name}
			</a>
		);
	}

  return (
    <Link to={drinkHref(match.id)} className={className} title="View drink">
      {name}
    </Link>
  );
}
