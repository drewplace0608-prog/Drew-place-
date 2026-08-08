import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getTasks } from '@/app/actions/tasks'
import { AppHeader } from '@/components/app-header'
import { TaskDashboard } from '@/components/task-dashboard'

export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in')

  const tasks = await getTasks()

  return (
    <div className="min-h-svh bg-background">
      <AppHeader name={session.user.name} email={session.user.email} />
      <main className="mx-auto w-full max-w-5xl px-4 py-6 md:py-10">
        <TaskDashboard initialTasks={tasks} userName={session.user.name} />
      </main>
    </div>
  )
}
