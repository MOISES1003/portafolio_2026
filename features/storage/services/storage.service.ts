import { STORAGE_FOLDER } from "@/utils";
import { StorageRepository } from "../repositories";

const storageRepository = new StorageRepository();
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadImage(logoFile: File): Promise<string> {
    if (!logoFile || logoFile.size === 0) {
        throw new Error("No se recibió ningún archivo de imagen válido");
    }

    if (!logoFile.type.startsWith("image/")) {
        throw new Error("Solo se permiten archivos de imagen");
    }

    if (logoFile.size > MAX_IMAGE_SIZE_BYTES) {
        throw new Error("La imagen supera el tamaño máximo permitido (5 MB)");
    }

    return storageRepository.uploadImage(logoFile, STORAGE_FOLDER);
}
