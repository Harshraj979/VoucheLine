import { cookies } from "next/headers";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { NewOrgForm } from "@/components/NewOrgForm";
import { Sidebar } from "@/components/Sidebar";

export const dynamic = "force-dynamic";

export default async function NewOrgPage() {
  let userName = "Admin";
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (token) {
      const payload = await verifyToken(token);
      userName = payload.name;
    }
  } catch {}

  return (
    <div className="app-shell">
      <Sidebar userName={userName} />
      <NewOrgForm />
    </div>
  );
}
