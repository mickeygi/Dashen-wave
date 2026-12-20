import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth";
import ForgotPasswordForm from "@/components/admin/ForgotPasswordForm";

export const metadata = {
  title: "Forgot Password — Admin",
  robots: { index: false, follow: false },
};

export default async function ForgotPasswordPage() {
  const session = await requireAdminSession();
  if (session) {
    redirect("/admin");
  }

  return <ForgotPasswordForm />;
}
