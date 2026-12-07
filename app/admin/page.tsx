import { requireAdminSession } from "@/lib/auth/requireSession";
import { ViewsDashboard } from "@/features/views/components";

export default async function HomeAdmin() {
    const { user } = await requireAdminSession();
    const displayName = user.name || user.email;

    return <ViewsDashboard userName={displayName} />;
}
