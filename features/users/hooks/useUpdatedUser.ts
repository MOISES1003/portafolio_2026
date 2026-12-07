import { Dispatch, SetStateAction } from "react";
import { useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import { alertMessages } from "@/utils/alertMessages";
import { showConfirm } from "@/utils/alerts";
import { updateUserApi } from "../api";
import { IAdminUser, UpdateUserPayload } from "../user.types";

interface UseUpdatedUserProps {
    setOpenModal: Dispatch<SetStateAction<boolean>>;
}

export const useUpdatedUser = ({ setOpenModal }: UseUpdatedUserProps) => {
    const queryClient = useQueryClient();
    const { msAll, msUsers } = alertMessages;

    const { mutate, isLoading } = useMutation<IAdminUser, unknown, UpdateUserPayload>(
        ({ id, data }) => updateUserApi(id, data),
        {
            onSuccess: () => {
                queryClient.invalidateQueries(["queryUsers"]);
                setOpenModal(false);
                toast.success(msUsers.successUpdated);
            },
            onError: (err) => {
                const message = err instanceof Error ? err.message : msUsers.errorUpdated;
                toast.error(message);
            },
        }
    );

    const handleUpdatedUser = async (payload: UpdateUserPayload) => {
        const isConfirmed = await showConfirm({
            title: msAll.update,
            text: msUsers.updated,
        });
        if (!isConfirmed) return;
        mutate(payload);
    };

    return {
        handleUpdatedUser,
        isLoadingUpdated: isLoading,
    };
};
