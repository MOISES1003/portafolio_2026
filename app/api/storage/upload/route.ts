import { NextRequest } from "next/server";
import { uploadImage } from "@/features/storage/services";
import { requireAdminApiSession } from "@/lib/auth/requireSession";
import { errorResponse, successResponse } from "@/utils/apiResponse";
import { normalizeError } from "@/utils/erros";

export async function POST(req: NextRequest) {
    try {
        const { error } = await requireAdminApiSession();
        if (error) return error;

        const formData = await req.formData();
        const file = formData.get("file");

        if (!(file instanceof File)) {
            return errorResponse({
                status: 400,
                error: "Debes enviar una imagen válida en el campo 'file'",
            });
        }

        const url = await uploadImage(file);

        return successResponse({
            status: 201,
            data: { url },
            message: "Imagen subida correctamente",
        });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Error al subir la imagen";
        const isValidationError =
            (message.includes("archivo") || message.includes("imagen")) &&
            !message.includes("BLOB_READ_WRITE_TOKEN");
        const status = isValidationError ? 400 : 500;
        const appError = normalizeError(err, message, status);

        return errorResponse({
            status,
            error: appError.message,
            detailError: status === 500 ? appError.detail : undefined,
        });
    }
}
