// src/features/bar/components/DrinkModal/DrinkModal.tsx
import { useEffect, useId, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Panel } from "@/components/ui/Panel";
import { paths } from "@/routes/paths";
import { useAuthStatus } from "../../../auth/hooks/useAuth";
import { isManager } from "@/shared/permissions";
import { FAMILY_INFO } from "../../shared/families";
import { listDrinks } from "../../api";
import { ChangeChips } from "../ChangeChips";
import { ancestors, drinkHref, indexById } from "../../lib/lineage";
import type { Drink } from "../../types";
import "../../lineage.css";
import "./drink-modal.css";

interface DrinkModalProps {
  open: boolean;
  drinkId: string | number | null;
  onClose: () => void;
  /** Optional cached list from the parent menu to avoid duplicate fetches. */
  initialDrinks?: Drink[] | null;
  /** Optional handler to switch drinks inside the popup instead of navigating. */
  onSelectDrink?: (drinkId: Drink["id"]) => void;
  /** Optional custom handler for "Order this" (defaults to navigating to bar with state). */
  onOrder?: (drink: Drink) => void;
}

export function DrinkModal({
  open,
  drinkId,
  onClose,
  initialDrinks = null,
  onSelectDrink,
  onOrder,
}: DrinkModalProps) {
  const titleId = useId();
  const navigate = useNavigate();
  const { role } = useAuthStatus();
  const [drinks, setDrinks] = useState<Drink[] | null>(initialDrinks);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (initialDrinks) {
      setDrinks(initialDrinks);
      setFailed(false);
    }
  }, [initialDrinks]);

  useEffect(() => {
    if (!open || drinks !== null) return;

    let cancelled = false;
    setFailed(false);
    listDrinks()
      .then((r) => !cancelled && setDrinks(r))
      .catch(() => !cancelled && setFailed(true));

    return () => {
      cancelled = true;
    };
  }, [open, drinks]);

  // Escape key & scroll lock while open
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const view = useMemo(() => {
    if (!drinks || drinkId == null) return null;
    const targetId = String(drinkId);
    const drink = drinks.find((r) => String(r.id) === targetId);
    if (!drink) return { drink: null as Drink | null };

    const byId = indexById(drinks);
    const chain = ancestors(drink, byId);
    return {
      drink,
      chain,
      parent: chain.length ? chain[chain.length - 1] : null,
    };
  }, [drinks, drinkId]);

  if (!open) return null;

  const drink = view?.drink ?? null;

  const handleOrder = () => {
    if (!drink) return;
    if (onOrder) {
      onOrder(drink);
    } else {
      navigate(paths.bar, { state: { drink: drink.name } });
    }
    onClose();
  };

	const renderDrinkLink = (id: Drink["id"], label: string) => {
		if (onSelectDrink) {
			return (
				<a
					href={drinkHref(id)}
					onClick={(e) => {
						// Let Cmd/Ctrl/Shift/middle-click open the normal route in a new tab
						if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
						e.preventDefault();
						onSelectDrink(id);
					}}
				>
					{label}
				</a>
			);
		}
		return (
			<Link to={drinkHref(id)} onClick={onClose}>
				{label}
			</Link>
		);
	};
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-dialog drink-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="modal-header">
          <div>
            <p className="eyebrow">bar / drink</p>
            <h2 id={titleId}>{drink ? drink.name : "Drink"}</h2>
            {drink?.hidden && (
              <p><span className="family-tag">Hidden from menu</span></p>
            )}
            {drink?.family && (
              <p>
                <span className={`family-tag family--${drink.family}`}>
                  {FAMILY_INFO[drink.family].label} family
                </span>
              </p>
            )}
          </div>
          <button
            type="button"
            className="modal-close"
            aria-label="Close drink details"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="modal-body">
          {failed && <p className="menu-note">Couldn&apos;t load this drink.</p>}
          {!failed && drinks === null && <p className="menu-note">Loading…</p>}
          {view && !drink && (
            <p className="menu-note">That drink isn&apos;t on the menu.</p>
          )}

          {view && drink && (
            <div className="drink-detail">
              {drink.description && (
                <p className="drink-description">{drink.description}</p>
              )}

              {view.chain && view.chain.length > 1 && (
                <nav className="breadcrumb" aria-label="Lineage">
                  {view.chain.map((a) => (
                    <span key={a.id}>
                      {renderDrinkLink(a.id, a.name)}
                      <span aria-hidden="true"> → </span>
                    </span>
                  ))}
                  <span aria-current="page">{drink.name}</span>
                </nav>
              )}

              {view.parent && (
                <p className="based-on">
                  Based on {renderDrinkLink(view.parent.id, view.parent.name)}
                </p>
              )}

              <ChangeChips changes={drink.changes} />

              <Panel className="drink-recipe">
                <h3>Ingredients</h3>
                <p className="drink-text">{drink.ingredients}</p>
                {drink.instructions && (
                  <>
                    <h3>Method</h3>
                    <p className="drink-text">{drink.instructions}</p>
                  </>
                )}
              </Panel>

              <div className="drink-actions">
                <button type="button" onClick={handleOrder}>
                  Order this
                </button>
                {isManager(role) && (
                  <Link
                    className="nav-tab"
                    to={`/bar/drinks/${drink.id}/edit`}
                    onClick={onClose}
                  >
                    Edit
                  </Link>
                )}
                <button type="button" className="nav-tab" onClick={onClose}>
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
