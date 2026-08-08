'use client'

import { useState, useTransition } from 'react'
import { createTask, type Priority } from '@/app/actions/tasks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'

export function AddTaskForm() {
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [isPending, startTransition] = useTransition()

  const reset = () => {
    setTitle('')
    setNotes('')
    setPriority('medium')
    setDueDate('')
    setExpanded(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    startTransition(async () => {
      await createTask({
        title,
        notes: notes || null,
        priority,
        dueDate: dueDate || null,
      })
      toast.success('Task added')
      reset()
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-border bg-card p-4"
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="task-title" className="sr-only">
            Task title
          </FieldLabel>
          <div className="flex items-center gap-2">
            <Input
              id="task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => setExpanded(true)}
              placeholder="Add a new task..."
              autoComplete="off"
            />
            <Button type="submit" disabled={isPending || !title.trim()}>
              <Plus data-icon="inline-start" aria-hidden="true" />
              Add
            </Button>
          </div>
        </Field>

        {expanded && (
          <>
            <Field>
              <FieldLabel htmlFor="task-notes">Notes</FieldLabel>
              <Textarea
                id="task-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional details..."
                rows={2}
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="task-priority">Priority</FieldLabel>
                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v as Priority)}
                >
                  <SelectTrigger id="task-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="task-due">Due date</FieldLabel>
                <Input
                  id="task-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </Field>
            </div>
          </>
        )}
      </FieldGroup>
    </form>
  )
}
