import type {
  RouteSearchInput,
  RouteSearchResponse,
} from "@/types/route";

export async function searchRoutes(
  input: RouteSearchInput
): Promise<RouteSearchResponse> {
  const response = await fetch("/api/route/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Gagal mencari rute."
    );
  }

  return result as RouteSearchResponse;
}