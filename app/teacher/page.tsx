import { notFound } from "next/navigation";
import { getState } from "@/lib/store";
import { localeFrom } from "@/lib/i18n";
import { TeacherDashboard } from "./teacher-dashboard";

export const dynamic = "force-dynamic";

export default async function TeacherPage({ searchParams }: { searchParams: Promise<{ lang?: string; classId?: string }> }) {
  const query = await searchParams;
  const locale = localeFrom(query.lang);
  const state = getState(query.classId);
  if (!state) notFound();
  return <TeacherDashboard initialState={state} locale={locale} classId={state.classId} />;
}
