import { useQuery } from "react-query";
import { toast } from "sonner";
import { fetchViewsDashboard } from "../api";
import { ViewsDashboardData } from "../views.types";

export const useQueryViews = (from: string, to: string) => {
    const tzOffset = typeof window !== "undefined" ? new Date().getTimezoneOffset() : 0;

    const { data, isLoading, isFetching, refetch } = useQuery<ViewsDashboardData, unknown>(
        ["queryViewsDashboard", from, to, tzOffset],
        () => fetchViewsDashboard({ from, to, tzOffset }),
        {
            enabled: Boolean(from && to),
            keepPreviousData: true,
            staleTime: 1000 * 30,
            onError: (err) => {
                const msg = err instanceof Error ? err.message : "Error al cargar vistas";
                toast.error(msg);
            },
        }
    );

    return {
        viewsData: data,
        isLoading,
        isFetching,
        refetch,
    };
};
