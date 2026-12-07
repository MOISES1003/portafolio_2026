import { put } from "@vercel/blob";

export class StorageRepository {
    async uploadImage(file: File, folder: string): Promise<string> {
        if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.VERCEL_OIDC_TOKEN) {
            throw new Error(
                "Falta configurar BLOB_READ_WRITE_TOKEN en las variables de entorno para subir imágenes a Vercel Blob"
            );
        }

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const pathname = `${folder}/${Date.now()}_${safeName}`;

        const blob = await put(pathname, file, {
            access: "public",
            addRandomSuffix: true,
            contentType: file.type || undefined,
        });

        if (!blob?.url) {
            throw new Error("No se pudo obtener la URL pública de Vercel Blob");
        }

        return blob.url;
    }
}
