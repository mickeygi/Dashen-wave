import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db-init";
import { serializeVideo } from "@/lib/videos";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Console",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  await ensureDatabaseReady();
  const [rows, adminUser] = await Promise.all([
    db.video.findMany({
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    }),
    db.user.findUnique({
      where: { id: session.user.id },
      select: { mustChangePassword: true },
    }),
  ]);

  return (
    <Suspense fallback={<div className="py-20 text-center text-dim">Loading…</div>}>
      <AdminDashboard
        initialVideos={rows.map(serializeVideo)}
        adminEmail={session.user.email ?? "admin"}
        initialMustChangePassword={Boolean(adminUser?.mustChangePassword)}
      />
    </Suspense>
  );
}
