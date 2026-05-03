import { redirect } from 'next/navigation';
import { DEFAULT_PROJECT_SLUG } from '@/lib/demo-ids';

export default function Home() {
  redirect(`/${DEFAULT_PROJECT_SLUG}/chat`);
}
