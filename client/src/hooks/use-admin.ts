import { useQuery } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

export function useAdmin() {
  const { user } = useAuth();
  
  const { data, isLoading } = useQuery<{ isAdmin: boolean }>({
    queryKey: ["/api/auth/admin-status"],
    enabled: !!user,
  });

  return {
    isAdmin: data?.isAdmin ?? false,
    isLoading,
  };
}
