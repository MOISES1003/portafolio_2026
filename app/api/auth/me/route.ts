import { getServerSession } from "@/lib/auth/requireSession";
import { errorResponse, successResponse } from "@/utils/apiResponse";

export async function GET() {
    const user = await getServerSession();

    if (!user) {
        return errorResponse({
            status: 401,
            error: "No autenticado",
        });
    }

    return successResponse({
        data: user,
        message: "Sesión válida",
    });
}
