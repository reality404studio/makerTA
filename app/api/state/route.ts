import { getState } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const classId = new URL(request.url).searchParams.get("classId") ?? undefined;
  const current = getState(classId);
  if (!current) return Response.json({ error: "수업을 찾을 수 없어요." }, { status: 404 });
  return Response.json(current, {
    headers: { "Cache-Control": "no-store" },
  });
}
