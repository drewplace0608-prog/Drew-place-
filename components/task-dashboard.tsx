'use client'

import { useMemo, useState } from 'react'
import type { Task } from '@/lib/db/schema'
import { AddTaskForm } from '@/components/add-task-form'
import { TaskItem } from '@/components/task-item'
import { AiAssistant } from '@/components/ai-assistant'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { cn } from '@/lib/utils'
import { ListTodo, Sparkles } from 'lucide-react'

type Filter = 'active' | 'completed' | 'all'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'all', label: 'All' },
]

export function TaskDashboard({
  initialTasks,
  userName,
}: {
  initialTasks: Task[]
  userName: string
}) {
  const [filter, setFilter] = useState<Filter>('active')
  const [assistantOpen, setAssistantOpen] = useState(false)

  const firstName = userName.split(' ')[0] || userName

  const counts = useMemo(() => {
    const active = initialTasks.filter((t) => !t.completed).length
    const completed = initialTasks.length - active
    return { active, completed, all: initialTasks.length }
  }, [initialTasks])

  const visibleTasks = useMemo(() => {
    if (filter === 'active') return initialTasks.filter((t) => !t.completed)
    if (filter === 'completed') return initialTasks.filter((t) => t.completed)
    return initialTasks
  }, [initialTasks, filter])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          {`Good to see you, ${firstName}`}
        </h1>
        <p className="text-sm text-muted-foreground">
          {counts.active > 0
            ? `You have ${counts.active} active ${counts.active === 1 ? 'task' : 'tasks'}.`
            : 'All caught up. Nice work.'}
        </p>
      </div>

      <AddTaskForm />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg bg-secondary p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                filter === f.value
                  ? 'bg-card text-card-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {f.label}
              <span className="ml-1.5 text-xs text-muted-foreground">
                {counts[f.value]}
              </span>
            </button>
          ))}
        </div>

        <Button variant="outline" onClick={() => setAssistantOpen(true)}>
          <Sparkles data-icon="inline-start" aria-hidden="true" />
          Ask AI
        </Button>
      </div>

      {visibleTasks.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ListTodo aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>
              {filter === 'completed' ? 'No completed tasks yet' : 'No tasks here'}
            </EmptyTitle>
            <EmptyDescription>
              {filter === 'completed'
                ? 'Check off a task and it will show up here.'
                : 'Add a task above, or let the AI assistant plan your day.'}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2">
          {visibleTasks.map((task) => (
            <li key={task.id}>
              <TaskItem task={task} />
            </li>
          ))}
        </ul>
      )}

      <AiAssistant open={assistantOpen} onOpenChange={setAssistantOpen} />
    </div>
  )
}
