// src/features/bar/api.ts
import { ApiError, request } from "@/lib/http";
import type { BarStatus, Drink, Order, OrderStatus, PublicOrder } from "./types.ts";
import { BarClosedError } from "./errors.ts";

type DrinkInput = Omit<Drink, "id" | "createdAt">;

const BASE = "/api/bar";

async function barRequest<T>(url: string, init?: RequestInit): Promise<T> {
  try {
    return await request<T>(url, init);
  } catch (err) {
    // Only the "bar is closed" refusal is a BarClosedError. Other 403s (not allowed) are real errors.
    if (err instanceof ApiError && err.code === "bar_closed") {
      throw new BarClosedError(err.message);
    }
    throw err;
  }
}

const order = (id: number) => `${BASE}/orders/${id}`;
const drink = (id: number) => `${BASE}/drinks/${id}`;

// Guests: placing an order and checking on it return only { id, drink, status }.
export const placeOrder = (guestName: string, drinkName: string) =>
  barRequest<PublicOrder>(`${BASE}/orders`, {
    method: "POST",
    body: JSON.stringify({ guestName, drink: drinkName }),
  });

export const getOrder = (id: number) => barRequest<PublicOrder>(order(id));

// Managers and admins: full orders, including the guest's name.
export const listOrders = () => barRequest<Order[]>(`${BASE}/orders`);

export const updateOrderStatus = (id: number, status: OrderStatus) =>
  barRequest<Order>(order(id), { method: "PATCH", body: JSON.stringify({ status }) });

export const deleteOrder = (id: number) => barRequest<void>(order(id), { method: "DELETE" });

export const listDrinks = () => barRequest<Drink[]>(`${BASE}/drinks`);

export const createDrink = (body: DrinkInput) =>
  barRequest<Drink>(`${BASE}/drinks`, { method: "POST", body: JSON.stringify(body) });

export const updateDrink = (id: number, body: Partial<DrinkInput>) =>
  barRequest<Drink>(drink(id), { method: "PATCH", body: JSON.stringify(body) });

export const deleteDrink = (id: number) => barRequest<void>(drink(id), { method: "DELETE" });

export const getBarStatus = () => barRequest<BarStatus>(`${BASE}/status`);

export const setBarStatus = (isOpen: boolean) =>
  barRequest<BarStatus>(`${BASE}/status`, { method: "PATCH", body: JSON.stringify({ isOpen }) });
