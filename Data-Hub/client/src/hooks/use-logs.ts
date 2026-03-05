import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type LogInput, type LogsListResponse } from "@shared/routes";

interface LogFilters {
  clientId?: string;
  startDate?: string;
  endDate?: string;
}

export function useLogs(filters: LogFilters = {}) {
  return useQuery({
    queryKey: [api.logs.list.path, filters],
    queryFn: async (): Promise<LogsListResponse> => {
      const params = new URLSearchParams();
      if (filters.clientId) params.append("clientId", filters.clientId);
      if (filters.startDate) params.append("startDate", filters.startDate);
      if (filters.endDate) params.append("endDate", filters.endDate);

      const url = `${api.logs.list.path}${params.toString() ? `?${params.toString()}` : ''}`;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch logs");
      return api.logs.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: LogInput) => {
      const validated = api.logs.create.input.parse(data);
      const res = await fetch(api.logs.create.path, {
        method: api.logs.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create log");
      return api.logs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [api.logs.list.path] }),
  });
}
