import { AppShell } from '../../../layouts/AppLayout';
import { StudentManagementPage } from '../../../views/teacher/StudentManagementPage';
export default function Page() { return <AppShell requireTeacher><StudentManagementPage /></AppShell>; }
