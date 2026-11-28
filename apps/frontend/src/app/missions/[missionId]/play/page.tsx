import { MISSIONS, DAILY_CHALLENGE_POOL } from '@query/story-content';
import { AppShell } from '../../../../layouts/AppLayout';
import { SqlPlaygroundPage } from '../../../../views/SqlPlaygroundPage';

export function generateStaticParams() {
  return [...MISSIONS, ...DAILY_CHALLENGE_POOL].map((m) => ({ missionId: m.id }));
}

export default function Page() {
  return <AppShell><SqlPlaygroundPage /></AppShell>;
}
