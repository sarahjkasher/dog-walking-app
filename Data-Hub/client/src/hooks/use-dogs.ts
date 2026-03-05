import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type DogInput, type DogsListResponse } from "@shared/routes";

export function useDogs() {
  return useQuery({
    queryKey: [api.dogs.list.path],
    queryFn: async (): Promise<DogsListResponse> => {
      const res = await fetch(api.dogs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch dogs");
      return api.dogs.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateDog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: DogInput) => {
      const validated = api.dogs.create.input.parse(data);
      const res = await fetch(api.dogs.create.path, {
        method: api.dogs.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create dog");
      return api.dogs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [api.dogs.list.path] }),
  });
}
