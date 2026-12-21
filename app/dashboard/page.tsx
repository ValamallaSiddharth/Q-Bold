import { cookies } from 'vinext/shims/headers';
import { redirect } from 'next/navigation';
import DemoDashboard from '@/components/DemoDashboard';
import { COOKIE, session } from '@/lib/demoServer';

export default async function Page() {
  const account = await session((await cookies()).get(COOKIE)?.value || '');
  if (!account) redirect('/login');
  if (account.role === 'admin') redirect('/admin');
  return <DemoDashboard account={account} />;
}

