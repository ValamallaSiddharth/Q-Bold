import { cookies } from 'vinext/shims/headers';
import { redirect } from 'next/navigation';
import { COOKIE, session } from '@/lib/demoServer';
import DemoDashboard from '@/components/DemoDashboard';

export default async function Page() {
  const account = await session((await cookies()).get(COOKIE)?.value || '');
  if (!account) redirect('/login');
  if (account.role !== 'admin') redirect('/dashboard?access=denied');
  return <DemoDashboard account={account} admin />;
}

