'use server'

import { auth } from '@/lib/auth'
import { getTasks } from '@/app/actions/tasks'
import { generateObject } from 'ai'
import { headers } from 'next/headers'
import { z } from 'zod'

async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user
}

const suggestionSchema = z.object({
  message: z
    .string()
    .describe('A short, friendly one-sentence summary of the plan for the user.'),
  tasks: z
    .array(
      z.object({
        title: z.string().describe('A concise, actionable task title.'),
        priority: z
          .enum(['low', 'medium', 'high'])
          .describe('How urgent/important the task is.'),
        notes: z
          .string()
          .describe('Optional short helper note. Empty string if none.'),
      }),
    )
    .min(1)
    .max(8)
    .describe('The suggested tasks to break the goal into.'),
})

export type Suggestion = z.infer<typeof suggestionSchema>

export async function suggestTasks(goal: string): Promise<Suggestion> {
  await requireUser()

  const trimmed = goal.trim()
  if (!trimmed) throw new Error('Please describe what you want to get done.')

  // Give the model light context about what the user already has.
  const existing = await getTasks()
  const activeTitles = existing
    .filter((t) => !t.completed)
    .slice(0, 20)
    .map((t) => `- ${t.title} (${t.priority})`)
    .join('\n')

  const { object } = await generateObject({
    model: 'google/gemini-3.5-flash',
    schema: suggestionSchema,
    system:
      'You are a friendly, practical productivity assistant inside a task manager app called "Drew\'s Place". ' +
      'When the user describes a goal, break it into a short list of clear, actionable tasks. ' +
      'Keep titles concise (under ~8 words) and set realistic priorities. ' +
      'Avoid duplicating tasks the user already has. Do not include more than 8 tasks.',
    prompt:
      (activeTitles
        ? `The user's current active tasks:\n${activeTitles}\n\n`
        : 'The user has no active tasks yet.\n\n') +
      `The user's goal or request: "${trimmed}"`,
  })

  return object
}
