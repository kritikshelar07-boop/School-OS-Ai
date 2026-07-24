import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import ParentPageClient from "./PageClient";

export default async function ParentPage() {
  const session = await getSession();
  if (!session || session.role !== "parent") redirect("/login");
  return <ParentPageClient name={session.name} />;
}
