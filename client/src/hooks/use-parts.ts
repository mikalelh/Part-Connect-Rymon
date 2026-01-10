import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type PartInput } from "@shared/routes";
import { z } from "zod";

export function useParts() {
  return useQuery({
    queryKey: [api.parts.list.path],
    queryFn: async () => {
      const res = await fetch(api.parts.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch parts");
      return api.parts.list.responses[200].parse(await res.json());
    },
  });
}

export function usePart(id: number) {
  return useQuery({
    queryKey: [api.parts.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.parts.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch part details");
      return api.parts.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreatePart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: PartInput) => {
      // API expects cents, but form might provide dollars.
      // Ensure data is correct before sending.
      // Schema validation happens here implicitly via parse if backend provided it,
      // but frontend should also ensure correct types.
      const res = await fetch(api.parts.create.path, {
        method: api.parts.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.parts.create.responses[400].parse(await res.json());
          throw new Error(error.message || "Validation failed");
        }
        if (res.status === 401) {
          throw new Error("Unauthorized - Please log in");
        }
        throw new Error("Failed to create part");
      }
      return api.parts.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.parts.list.path] });
    },
  });
}
