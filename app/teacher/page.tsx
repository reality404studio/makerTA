import { getState } from "@/lib/store";
import { TeacherDashboard } from "./teacher-dashboard";

export const dynamic = "force-dynamic";

export default function TeacherPage() {
  return <TeacherDashboard initialState={getState()} />;
}
