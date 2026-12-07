import { useQuery } from "react-query";
import { toast } from "sonner";
import { fetchUsers } from "../api";
import { IAdminUser } from "../user.types";

export const useQueryUsers = () => {
    const { data, isLoading, error } = useQuery<IAdminUser[], unknown>(
        ["queryUsers"],
        () => fetchUsers(),
        {
            staleTime: 1000 * 60 * 2,
            onError: (err) => {
                const message = err instanceof Error ? err.message : "Error al obtener usuarios";
                toast.error(message);
            },
        }
    );

    return {
        usersData: data || [],
        isLoading,
        error,
    };
};
