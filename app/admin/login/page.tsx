import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isGoogleAuthEnabled, requireAdminSession } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";

export const metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await requireAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <Suspense fallback={<div className="py-20 text-center text-dim">Loading…</div>}>
      <LoginForm googleEnabled={isGoogleAuthEnabled} />
    </Suspense>
  );
}
