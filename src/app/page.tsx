import { getSession } from '@/lib/session';
import { Header } from '@/components/shared/Header';
import { Dashboard } from '@/components/dashboard/Dashboard';

export default async function HomePage() {
  const session = await getSession();

  return (
    <div className="flex flex-col h-full">
      <Header employeeId={session?.employeeId} />
      <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
        <Dashboard />
      </main>
    </div>
  );
}
