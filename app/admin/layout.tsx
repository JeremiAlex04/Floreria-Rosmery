import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import AdminShell from "./AdminShell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const user = await currentUser();
    if (!user) redirect("/iniciosesion?next=/admin");
    if (user.role !== "admin" && user.role !== "worker") redirect("/");
    return <AdminShell>{children}</AdminShell>;
}
