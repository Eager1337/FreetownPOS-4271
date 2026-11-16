import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export function useRecentSales() {
  return useQuery(orpc.sales.recent.queryOptions({ input: { limit: 30 } }));
}

export function useCreateSale() {
  const qc = useQueryClient();
  return useMutation({
    ...orpc.sales.create.mutationOptions(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: orpc.products.list.queryKey() });
      qc.invalidateQueries({ queryKey: orpc.sales.recent.key() });
      qc.invalidateQueries({ queryKey: orpc.cashup.today.queryKey() });
      qc.invalidateQueries({ queryKey: orpc.stock.movements.key() });
    },
  });
}
