import { useQuery } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

export function useAdmin() {
  const { user } = useAuth();
  
  const { data, isLoading } = useQuery<{ isAdmin: boolean }>({
    queryKey: ["/api/auth/admin-status"],
    enabled: !!user,
    queryFn: async () => {
      const response = await fetch("/api/auth/admin-status", {
        credentials: "include",
      });
      if (!response.ok) {
        return { isAdmin: false };
      }
      return response.json();
    },
  });

  return {
    isAdmin: (user as any)?.isAdmin || data?.isAdmin || false,
    isLoading,
  };
}
