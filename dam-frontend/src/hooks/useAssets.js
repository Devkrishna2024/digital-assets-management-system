import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";

const fetchAssets = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.type) params.append("type", filters.type);
    if (filters.search) params.append("search", filters.search);
    if (filters.tags) params.append("tags", filters.tags);
    if (filters.sortBy) params.append("sortBy", filters.sortBy);
    if (filters.order) params.append("order", filters.order);

    const queryString = params.toString();
    const url = `/assets${queryString ? `?${queryString}` : ""}`;
    const res = await api.get(url);
    return res.data;
  } catch (error) {
    console.error("Error fetching assets:", error);
    // Return empty array instead of throwing to prevent app crash
    return [];
  }
};

export function useAssets(filters = {}) {
  return useQuery({
    queryKey: ["assets", filters],
    queryFn: () => fetchAssets(filters),
    retry: 1,
    refetchOnWindowFocus: false,
  });
}
