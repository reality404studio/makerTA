import { notFound } from "next/navigation";
import { getGroup, getGroupInteractions } from "@/lib/store";
import { StudentWorkspace } from "./student-workspace";

export const dynamic = "force-dynamic";

export default async function StudentPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  const group = getGroup(groupId);
  if (!group) notFound();
  return <StudentWorkspace group={structuredClone(group)} initialLogs={structuredClone(getGroupInteractions(groupId))} />;
}
