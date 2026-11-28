import { CHAPTERS } from '@query/story-content';
import { AppShell } from '../../../layouts/AppLayout';
import { ChapterDetailPage } from '../../../views/ChapterDetailPage';

export function generateStaticParams() {
  return CHAPTERS.map((c) => ({ chapterId: c.id }));
}

export default function Page() {
  return <AppShell><ChapterDetailPage /></AppShell>;
}
