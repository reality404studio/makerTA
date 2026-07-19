import { localeFrom } from "@/lib/i18n";
import { NewClassSetup } from "./new-class-setup";

export default async function NewClassPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const locale = localeFrom((await searchParams).lang);
  return <NewClassSetup locale={locale} />;
}
