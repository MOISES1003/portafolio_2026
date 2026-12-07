import { useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import { alertMessages } from "@/utils/alertMessages";
import { showConfirm } from "@/utils/alerts";
import { deleteUserApi } from "../api";
import { IAdminUser } from "../user.types";

export const useDeleteUser = () => {
    const queryClient = useQueryClient();
    const { msAll, msUsers } = alertMessages;

    const { mutate, isLoading } = useMutation<IAdminUser, unknown, number>(
        (id) => deleteUserApi(id),
        {
            onSuccess: () => {
                queryClient.invalidateQueries(["queryUsers"]);
                toast.success(msUsers.successDelete);
            },
            onError: (err) => {
                const message = err instanceof Error ? err.message : msUsers.errorDelete;
                toast.error(message);
            },
        }
    );

    const handleDeleteUser = async (id: number) => {
        const isConfirmed = await showConfirm({
            title: msAll.delete,
            text: msUsers.delete,
        });
        if (!isConfirmed) return;
        mutate(id);
    };

    return {
        handleDeleteUser,
        isLoadingDelete: isLoading,
    };
};
