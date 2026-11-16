import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";
import { clearToken, setToken } from "../lib/session";

export function useMe() {
  return useQuery(orpc.auth.me.queryOptions());
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    ...orpc.auth.login.mutationOptions(),
    onSuccess: (res) => {
      setToken(res.token);
      qc.setQueryData(orpc.auth.me.queryKey(), res.user);
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    ...orpc.auth.logout.mutationOptions(),
    onSettled: () => {
      clearToken();
      qc.clear();
      qc.setQueryData(orpc.auth.me.queryKey(), null);
    },
  });
}

export function useStaff() {
  return useQuery(orpc.auth.listUsers.queryOptions());
}

export function useCreateStaff() {
  const qc = useQueryClient();
  return useMutation({
    ...orpc.auth.createUser.mutationOptions(),
    onSuccess: () => qc.invalidateQueries({ queryKey: orpc.auth.listUsers.queryKey() }),
  });
}

export function useSetStaffActive() {
  const qc = useQueryClient();
  return useMutation({
    ...orpc.auth.setUserActive.mutationOptions(),
    onSuccess: () => qc.invalidateQueries({ queryKey: orpc.auth.listUsers.queryKey() }),
  });
}
