import { AppShell } from '../../../layouts/AppLayout';
import { ClassManagementPage } from '../../../views/teacher/ClassManagementPage';
export default function Page() { return <AppShell requireTeacher><ClassManagementPage /></AppShell>; }
