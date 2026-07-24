import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { teacherHomeroom } from "@/lib/queries";
import TeacherPageClient from "./PageClient";

export default async function TeacherPage() {
  const session = await getSession();
  if (!session || session.role !== "teacher") redirect("/login");

  const homeroom = teacherHomeroom(session.userId);
  const classLabel = homeroom ? `${homeroom.grade}${homeroom.section}` : "—";

  return <TeacherPageClient name={session.name} classLabel={classLabel} />;
}
