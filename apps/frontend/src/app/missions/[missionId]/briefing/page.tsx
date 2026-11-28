import { MISSIONS, DAILY_CHALLENGE_POOL } from '@query/story-content';
import { AppShell } from '../../../../layouts/AppLayout';
import { MissionBriefingPage } from '../../../../views/MissionBriefingPage';

export function generateStaticParams() {
  return [...MISSIONS, ...DAILY_CHALLENGE_POOL].map((m) => ({ missionId: m.id }));
}

export default function Page() {
  return <AppShell><MissionBriefingPage /></AppShell>;
}
