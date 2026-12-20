import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';

export default async function PosLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect('/pos/login');
  if (user.role === 'editor') redirect('/pos/login');
  return <>{children}</>;
}
