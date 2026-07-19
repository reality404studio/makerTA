import { generateBadges } from "@/lib/store";

export async function POST() {
  return Response.json({ badges: generateBadges() });
}
