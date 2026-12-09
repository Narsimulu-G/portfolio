import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const authenticated = await getAdminSession();
  if (authenticated) {
    redirect("/admin");
  }
  return <LoginForm />;
}
