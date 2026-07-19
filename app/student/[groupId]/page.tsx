import { notFound } from "next/navigation";
import { getGroup, getGroupInteractions } from "@/lib/store";
import { localeFrom } from "@/lib/i18n";
import { StudentWorkspace } from "./student-workspace";

export const dynamic = "force-dynamic";

export default async function StudentPage({ params, searchParams }: { params: Promise<{ groupId: string }>; searchParams: Promise<{ lang?: string; classId?: string }> }) {
  const { groupId } = await params;
  const query = await searchParams;
  const locale = localeFrom(query.lang);
  const group = getGroup(groupId, query.classId);
  if (!group) notFound();
  return <StudentWorkspace group={structuredClone(group)} initialLogs={structuredClone(getGroupInteractions(groupId, query.classId))} locale={locale} classId={query.classId ?? "sample"} />;
}
