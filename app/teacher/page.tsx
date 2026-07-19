import { getState } from "@/lib/store";
import { localeFrom } from "@/lib/i18n";
import { TeacherDashboard } from "./teacher-dashboard";

export const dynamic = "force-dynamic";

export default async function TeacherPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const locale = localeFrom((await searchParams).lang);
  return <TeacherDashboard initialState={getState()} locale={locale} />;
}
