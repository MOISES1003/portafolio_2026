import { ApiResponse } from "@/globalTypes";

interface UploadImageResponse {
    url: string;
}

export async function uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/storage/upload", {
        method: "POST",
        body: formData,
    });

    const responseData: ApiResponse<UploadImageResponse> = await res.json();

    if (!res.ok || !responseData.success || !responseData.data?.url) {
        throw new Error(responseData.error || "Error al subir la imagen");
    }

    return responseData.data.url;
}
