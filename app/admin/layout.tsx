import Sidebar from "@/components/admin/Sidebar";
import { requireAdminSession } from "@/lib/auth/requireSession";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdminSession();

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900">
      {/* Sidebar */}
      <Sidebar />
      <main className="flex-1 pt-14 md:pt-0 min-w-0">{children}</main>
    </div>
  );
}
