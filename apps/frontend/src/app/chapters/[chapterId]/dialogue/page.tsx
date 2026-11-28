import { CHAPTERS } from '@query/story-content';
import { AppShell } from '../../../../layouts/AppLayout';
import { StoryDialoguePage } from '../../../../views/StoryDialoguePage';

export function generateStaticParams() {
  return CHAPTERS.map((c) => ({ chapterId: c.id }));
}

export default function Page() {
  return <AppShell><StoryDialoguePage /></AppShell>;
}
