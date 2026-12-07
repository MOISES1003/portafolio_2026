import { Dispatch, SetStateAction } from "react";
import { useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import { alertMessages } from "@/utils/alertMessages";
import { showConfirm } from "@/utils/alerts";
import { insertUserApi } from "../api";
import { CreateUserFormData, IAdminUser } from "../user.types";

interface UseInsertUserProps {
    setOpenModal: Dispatch<SetStateAction<boolean>>;
}

export const useInsertUser = ({ setOpenModal }: UseInsertUserProps) => {
    const queryClient = useQueryClient();
    const { msAll, msUsers } = alertMessages;

    const { mutate, isLoading } = useMutation<IAdminUser, unknown, CreateUserFormData>(
        (newUser) => insertUserApi(newUser),
        {
            onSuccess: () => {
                queryClient.invalidateQueries(["queryUsers"]);
                setOpenModal(false);
                toast.success(msUsers.success);
            },
            onError: (err) => {
                const message = err instanceof Error ? err.message : msUsers.error;
                toast.error(message);
            },
        }
    );

    const handleInsertUser = async (newUser: CreateUserFormData) => {
        const isConfirmed = await showConfirm({
            title: msAll.insert,
            text: msUsers.insert,
        });
        if (!isConfirmed) return;
        mutate(newUser);
    };

    return {
        handleInsertUser,
        isLoadingInsert: isLoading,
    };
};
