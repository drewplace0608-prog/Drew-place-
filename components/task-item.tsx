'use client'

import { useTransition } from 'react'
import type { Task } from '@/lib/db/schema'
import { toggleTask, deleteTask } from '@/app/actions/tasks'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CalendarDays, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

const PRIORITY_LABEL: Record<string, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

function priorityClasses(priority: string) {
  switch (priority) {
    case 'high':
      return 'border-transparent bg-destructive/10 text-destructive'
    case 'low':
      return 'border-transparent bg-muted text-muted-foreground'
    default:
      return 'border-transparent bg-accent text-accent-foreground'
  }
}

function formatDue(date: Date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))
}

export function TaskItem({ task }: { task: Task }) {
  const [isPending, startTransition] = useTransition()

  const handleToggle = (checked: boolean) => {
    startTransition(async () => {
      await toggleTask(task.id, checked)
    })
  }

  const handleDelete = () => {
    startTransition(async () => {
      await deleteTask(task.id)
      toast.success('Task deleted')
    })
  }

  const overdue =
    task.dueDate && !task.completed && new Date(task.dueDate) < new Date()

  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg border border-border bg-card p-3 transition-colors',
        task.completed && 'opacity-60',
        isPending && 'pointer-events-none opacity-70',
      )}
    >
      <Checkbox
        checked={task.completed}
        onCheckedChange={(v) => handleToggle(Boolean(v))}
        className="mt-0.5"
        aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p
          className={cn(
            'text-sm font-medium text-card-foreground text-pretty',
            task.completed && 'line-through',
          )}
        >
          {task.title}
        </p>
        {task.notes && (
          <p className="text-sm text-muted-foreground text-pretty">
            {task.notes}
          </p>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Badge className={priorityClasses(task.priority)}>
            {PRIORITY_LABEL[task.priority] ?? task.priority}
          </Badge>
          {task.dueDate && (
            <span
              className={cn(
                'inline-flex items-center gap-1 text-xs text-muted-foreground',
                overdue && 'text-destructive',
              )}
            >
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {formatDue(task.dueDate)}
              {overdue ? ' · overdue' : ''}
            </span>
          )}
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={handleDelete}
        aria-label={`Delete "${task.title}"`}
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </div>
  )
}
