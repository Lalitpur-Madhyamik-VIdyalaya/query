import { AppShell } from '../../layouts/AppLayout';
import { TeacherDashboardPage } from '../../views/teacher/TeacherDashboardPage';
export default function Page() { return <AppShell requireTeacher><TeacherDashboardPage /></AppShell>; }
