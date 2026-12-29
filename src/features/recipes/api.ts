// src/features/recipes/api.ts
import { request } from "@/lib/http";
import type { RecipeBodyInput, RecipeDto, RecipeSummaryDto } from "./shared/recipes";

export { ApiError } from "@/lib/http";

const BASE = "/api/recipes";

const one = (slug: string) => `${BASE}/${encodeURIComponent(slug)}`;

export const listRecipes = () => request<RecipeSummaryDto[]>(BASE);
export const getRecipe = (slug: string) => request<RecipeDto>(one(slug));

export const createRecipe = (body: RecipeBodyInput) =>
  request<RecipeDto>(BASE, { method: "POST", body: JSON.stringify(body) });

export const updateRecipe = (slug: string, body: RecipeBodyInput) =>
  request<RecipeDto>(one(slug), { method: "PUT", body: JSON.stringify(body) });

export const deleteRecipe = (slug: string) => request<void>(one(slug), { method: "DELETE" });

/** Uploads the (already shrunk) photo. The server checks size and type again. */
export const uploadPhoto = (slug: string, photo: Blob) =>
  request<{ photoUrl: string }>(`${one(slug)}/photo`, {
    method: "PUT",
    body: photo,
    headers: { "Content-Type": photo.type || "image/jpeg" },
  });

export const deletePhoto = (slug: string) => request<void>(`${one(slug)}/photo`, { method: "DELETE" });
