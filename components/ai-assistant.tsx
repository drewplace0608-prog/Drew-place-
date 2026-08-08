'use client'

import { useState, useTransition } from 'react'
import { suggestTasks, type Suggestion } from '@/app/actions/ai'
import { createTasksBulk, type Priority } from '@/app/actions/tasks'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from '@/components/ui/input-group'
import { cn } from '@/lib/utils'
import { Sparkles, ArrowUp } from 'lucide-react'
import { toast } from 'sonner'

const EXAMPLES = [
  'Plan a weekend trip to the coast',
  'Prepare for a job interview next week',
  'Launch a small side project',
]

const PRIORITY_LABEL: Record<Priority, string> = {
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

export function AiAssistant({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [goal, setGoal] = useState('')
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null)
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [error, setError] = useState<string | null>(null)
  const [thinking, startThinking] = useTransition()
  const [adding, startAdding] = useTransition()

  const reset = () => {
    setGoal('')
    setSuggestion(null)
    setSelected(new Set())
    setError(null)
  }

  const handleGenerate = () => {
    if (!goal.trim()) return
    setError(null)
    setSuggestion(null)
    startThinking(async () => {
      try {
        const result = await suggestTasks(goal)
        setSuggestion(result)
        setSelected(new Set(result.tasks.map((_, i) => i)))
      } catch (e) {
        setError(
          e instanceof Error ? e.message : 'Something went wrong. Try again.',
        )
      }
    })
  }

  const toggle = (index: number) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  const handleAdd = () => {
    if (!suggestion) return
    const chosen = suggestion.tasks.filter((_, i) => selected.has(i))
    if (chosen.length === 0) return
    startAdding(async () => {
      await createTasksBulk(
        chosen.map((t) => ({
          title: t.title,
          priority: t.priority as Priority,
          notes: t.notes || null,
        })),
      )
      toast.success(
        `Added ${chosen.length} ${chosen.length === 1 ? 'task' : 'tasks'}`,
      )
      reset()
      onOpenChange(false)
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) reset()
        onOpenChange(v)
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            AI Assistant
          </DialogTitle>
          <DialogDescription>
            Describe a goal and I&apos;ll break it into tasks you can add to your list.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <InputGroup>
            <InputGroupTextarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Get ready to run a 10k in two months"
              rows={3}
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' &&
                  (e.metaKey || e.ctrlKey) &&
                  !e.nativeEvent.isComposing &&
                  e.keyCode !== 229
                ) {
                  e.preventDefault()
                  handleGenerate()
                }
              }}
            />
            <InputGroupAddon align="block-end">
              <span className="text-xs text-muted-foreground">
                {'\u2318 / Ctrl + Enter'}
              </span>
              <InputGroupButton
                className="ml-auto"
                onClick={handleGenerate}
                disabled={thinking || !goal.trim()}
              >
                {thinking ? (
                  <Spinner />
                ) : (
                  <ArrowUp data-icon="inline-start" aria-hidden="true" />
                )}
                {thinking ? 'Thinking' : 'Generate'}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>

          {!suggestion && !thinking && (
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => setGoal(ex)}
                  className="rounded-full border border-border bg-secondary px-3 py-1 text-xs text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {ex}
                </button>
              ))}
            </div>
          )}

          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          {suggestion && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground text-pretty">
                {suggestion.message}
              </p>
              <ul className="flex max-h-64 flex-col gap-2 overflow-y-auto">
                {suggestion.tasks.map((t, i) => (
                  <li key={i}>
                    <label
                      className={cn(
                        'flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 transition-colors',
                        selected.has(i) ? 'bg-accent/40' : 'hover:bg-secondary',
                      )}
                    >
                      <Checkbox
                        checked={selected.has(i)}
                        onCheckedChange={() => toggle(i)}
                        className="mt-0.5"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-sm font-medium text-foreground text-pretty">
                          {t.title}
                        </span>
                        {t.notes && (
                          <span className="text-xs text-muted-foreground text-pretty">
                            {t.notes}
                          </span>
                        )}
                        <Badge
                          className={cn('mt-0.5 w-fit', priorityClasses(t.priority))}
                        >
                          {PRIORITY_LABEL[t.priority]}
                        </Badge>
                      </div>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {suggestion && (
          <DialogFooter>
            <Button variant="ghost" onClick={reset} disabled={adding}>
              Start over
            </Button>
            <Button onClick={handleAdd} disabled={adding || selected.size === 0}>
              {adding && <Spinner data-icon="inline-start" />}
              {`Add ${selected.size} ${selected.size === 1 ? 'task' : 'tasks'}`}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
