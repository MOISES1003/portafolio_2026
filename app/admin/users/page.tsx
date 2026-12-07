"use client";

import { useState } from "react";
import { ColDef, ICellRendererParams } from "ag-grid-community";
import { PencilLine, Plus, Trash2 } from "lucide-react";
import ContentPage from "@/components/admin/ContentPage";
import DataTable from "@/components/admin/DataTable";
import TitlePage from "@/components/admin/TitlePage";
import { FooterModal } from "@/components/FooterModal";
import Modal from "@/components/Modal";
import { UserForm } from "@/features/users/components";
import {
    useDeleteUser,
    useInsertUser,
    useQueryUsers,
    useUpdatedUser,
} from "@/features/users/hooks";
import { CreateUserFormData, IAdminUser, UpdateUserFormData } from "@/features/users/user.types";

const initialValues: UpdateUserFormData = {
    name: "",
    email: "",
    password: "",
    role: "ADMIN",
    active: true,
};

export default function UsersPage() {
    const [openModal, setOpenModal] = useState(false);
    const [currentUser, setCurrentUser] = useState<IAdminUser | null>(null);

    const { usersData, isLoading } = useQueryUsers();
    const { handleInsertUser, isLoadingInsert } = useInsertUser({ setOpenModal });
    const { handleUpdatedUser, isLoadingUpdated } = useUpdatedUser({ setOpenModal });
    const { handleDeleteUser } = useDeleteUser();

    const userColumns: ColDef<IAdminUser>[] = [
        { field: "name", headerName: "Nombre", flex: 1, minWidth: 150 },
        { field: "email", headerName: "Email", flex: 1, minWidth: 200 },
        { field: "role", headerName: "Rol", width: 120 },
        {
            field: "active",
            headerName: "Estado",
            width: 120,
            cellRenderer: (params: ICellRendererParams<IAdminUser>) => (
                <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        params.value
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-zinc-200 text-zinc-600"
                    }`}
                >
                    {params.value ? "Activo" : "Inactivo"}
                </span>
            ),
        },
        {
            headerName: "Acciones",
            width: 120,
            pinned: "right",
            cellRenderer: (params: ICellRendererParams<IAdminUser>) => {
                const user = params.data;
                if (!user) return null;
                return (
                    <div className="flex h-full w-full items-center justify-center gap-3">
                        <button
                            className="cursor-pointer text-zinc-700 hover:text-blue-600"
                            title={`Editar ${user.name}`}
                            onClick={() => {
                                setCurrentUser(user);
                                setOpenModal(true);
                            }}
                        >
                            <PencilLine size={18} />
                        </button>
                        <button
                            className="cursor-pointer text-zinc-700 hover:text-red-600"
                            title={`Eliminar ${user.name}`}
                            onClick={() => handleDeleteUser(user.id)}
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                );
            },
        },
    ];

    const onSubmitUser = async (values: CreateUserFormData | UpdateUserFormData) => {
        if (currentUser) {
            await handleUpdatedUser({
                id: currentUser.id,
                data: values as UpdateUserFormData,
            });
        } else {
            await handleInsertUser(values as CreateUserFormData);
        }
    };

    return (
        <ContentPage>
            <TitlePage title="Mantenimiento de Usuarios" />

            <DataTable
                rowData={usersData}
                columnDefs={userColumns}
                loading={isLoading}
                headerAction={
                    <button
                        className="flex items-center gap-2 bg-blue-200 px-3 py-2 text-black cursor-pointer rounded-2xl text-sm font-medium hover:bg-blue-300 transition"
                        onClick={() => {
                            setCurrentUser(null);
                            setOpenModal(true);
                        }}
                    >
                        <Plus size={18} /> Nuevo Usuario
                    </button>
                }
            />

            <Modal
                isOpen={openModal}
                onClose={() => setOpenModal(false)}
                title={currentUser ? `Editar ${currentUser.name}` : "Nuevo Usuario"}
                footer={
                    <FooterModal
                        form="userForm"
                        onClose={() => setOpenModal(false)}
                        loading={isLoadingInsert || isLoadingUpdated}
                    />
                }
            >
                <UserForm
                    idForm="userForm"
                    isEdit={Boolean(currentUser)}
                    initialValues={
                        currentUser
                            ? {
                                  name: currentUser.name,
                                  email: currentUser.email,
                                  password: "",
                                  role: (currentUser.role === "EDITOR" ? "EDITOR" : "ADMIN"),
                                  active: currentUser.active,
                              }
                            : initialValues
                    }
                    onSubmitUser={onSubmitUser}
                />
            </Modal>
        </ContentPage>
    );
}
