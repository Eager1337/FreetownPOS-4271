import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export function useProducts() {
  return useQuery(orpc.products.list.queryOptions());
}

export function useSaveProduct() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: orpc.products.list.queryKey() });
  const create = useMutation({ ...orpc.products.create.mutationOptions(), onSuccess: refresh });
  const update = useMutation({ ...orpc.products.update.mutationOptions(), onSuccess: refresh });
  return { create, update };
}

export function useDeactivateProduct() {
  const qc = useQueryClient();
  return useMutation({
    ...orpc.products.deactivate.mutationOptions(),
    onSuccess: () => qc.invalidateQueries({ queryKey: orpc.products.list.queryKey() }),
  });
}
