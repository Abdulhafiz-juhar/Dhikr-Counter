import {
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createUserDhikr, getUserDhikrs } from "../api/dhikrApi";

export function useDhikr() {
  const queryClient = useQueryClient();
  const userId = 1;
  const {
    data: dhikrs,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["dhikrs", userId],
    queryFn: () => getUserDhikrs({ id: userId }),
  });

  const {} = useMutation({});

  const {} = useMutation({
    mutationFn: createUserDhikr,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dhikrs", userId] });
    },
  });

  return { dhikrs, isLoading, isError, error };
}
