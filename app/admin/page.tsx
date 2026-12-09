import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { getAdminPortfolioContent } from "@/lib/content";
import { getDb } from "@/lib/db";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await getAdminSession();
  if (!authenticated) {
    redirect("/admin/login");
  }

  const [initialContent, db] = await Promise.all([
    getAdminPortfolioContent(),
    getDb(),
  ]);

  return (
    <AdminDashboard
      initialContent={initialContent}
      dbConnected={Boolean(db)}
      cloudinaryConfigured={isCloudinaryConfigured()}
    />
  );
}
