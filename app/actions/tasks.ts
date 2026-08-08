'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { task } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export type Priority = 'low' | 'medium' | 'high'

export async function getTasks() {
  const userId = await getUserId()
  return db
    .select()
    .from(task)
    .where(eq(task.userId, userId))
    .orderBy(desc(task.createdAt))
}

export async function createTask(input: {
  title: string
  notes?: string | null
  priority?: Priority
  dueDate?: string | null
}) {
  const userId = await getUserId()
  const title = input.title.trim()
  if (!title) throw new Error('Title is required')

  await db.insert(task).values({
    userId,
    title,
    notes: input.notes?.trim() || null,
    priority: input.priority ?? 'medium',
    dueDate: input.dueDate ? new Date(input.dueDate) : null,
  })
  revalidatePath('/')
}

export async function updateTask(
  id: number,
  input: {
    title?: string
    notes?: string | null
    priority?: Priority
    dueDate?: string | null
  },
) {
  const userId = await getUserId()
  const patch: Record<string, unknown> = { updatedAt: new Date() }
  if (input.title !== undefined) patch.title = input.title.trim()
  if (input.notes !== undefined) patch.notes = input.notes?.trim() || null
  if (input.priority !== undefined) patch.priority = input.priority
  if (input.dueDate !== undefined)
    patch.dueDate = input.dueDate ? new Date(input.dueDate) : null

  await db
    .update(task)
    .set(patch)
    .where(and(eq(task.id, id), eq(task.userId, userId)))
  revalidatePath('/')
}

export async function toggleTask(id: number, completed: boolean) {
  const userId = await getUserId()
  await db
    .update(task)
    .set({ completed, updatedAt: new Date() })
    .where(and(eq(task.id, id), eq(task.userId, userId)))
  revalidatePath('/')
}

export async function deleteTask(id: number) {
  const userId = await getUserId()
  await db.delete(task).where(and(eq(task.id, id), eq(task.userId, userId)))
  revalidatePath('/')
}

// Used by the AI assistant to create multiple tasks at once.
export async function createTasksBulk(
  items: { title: string; priority?: Priority; notes?: string | null }[],
) {
  const userId = await getUserId()
  const rows = items
    .map((i) => ({
      userId,
      title: i.title.trim(),
      notes: i.notes?.trim() || null,
      priority: i.priority ?? 'medium',
    }))
    .filter((r) => r.title.length > 0)
  if (rows.length === 0) return
  await db.insert(task).values(rows)
  revalidatePath('/')
}
