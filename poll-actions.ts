import { supabase } from '@/lib/supabase'
import type { SupabaseClient } from '@supabase/supabase-js'

// Standardized error with codes
export class ActionError extends Error {
  code: 'VALIDATION_ERROR' | 'AUTH_REQUIRED' | 'DB_ERROR'
  details?: unknown
  constructor(code: ActionError['code'], message: string, details?: unknown) {
    super(message)
    this.name = 'ActionError'
    this.code = code
    this.details = details
  }
}

// Input/Output types
export type CreatePollInput = {
  title: string
  description?: string | null
  is_public?: boolean
  ends_at?: string | Date | null
  options: string[]
  created_by?: string // optional, will fallback to current user if not provided
}

export type UpdatePollInput = {
  title?: string
  description?: string | null
  is_public?: boolean
  status?: 'open' | 'closed'
  ends_at?: string | Date | null
}

type Actions = {
  createPoll(input: CreatePollInput): Promise<string>
  updatePoll(pollId: string, input: UpdatePollInput): Promise<string>
  deletePoll(pollId: string): Promise<void>
  castVote(pollId: string, optionId: string, userId?: string): Promise<void>
}

// Helpers
const toIsoOrNull = (value: string | Date | null | undefined): string | null => {
  if (!value) return null
  const d = value instanceof Date ? value : new Date(value)
  return isNaN(d.getTime()) ? null : d.toISOString()
}

const ensureUserId = async (client: SupabaseClient): Promise<string> => {
  const { data, error } = await client.auth.getUser()
  if (error || !data.user) throw new ActionError('AUTH_REQUIRED', 'User must be authenticated', error)
  return data.user.id
}

const validateCreatePollInput = (input: CreatePollInput) => {
  const title = (input.title || '').trim()
  if (!title) throw new ActionError('VALIDATION_ERROR', 'Title is required')
  const options = (input.options || []).map((o) => o.trim()).filter(Boolean)
  if (options.length < 2) throw new ActionError('VALIDATION_ERROR', 'At least two options are required')
  return { title, options }
}

// Factory to allow dependency injection (helps tests and future server clients)
export function createPollActions(client: SupabaseClient = supabase): Actions {
  return {
    async createPoll(input: CreatePollInput): Promise<string> {
      const { title, options } = validateCreatePollInput(input)
      const description = input.description ?? null
      const is_public = input.is_public ?? true
      const ends_at = toIsoOrNull(input.ends_at)
      const created_by = input.created_by ?? (await ensureUserId(client))

      try {
        const { data: poll, error: pollError } = await client
          .from('polls')
          .insert({ title, description, is_public, created_by, ends_at })
          .select()
          .single()
        if (pollError) throw new ActionError('DB_ERROR', pollError.message, pollError)

        const { error: optsError } = await client
          .from('poll_options')
          .insert(options.map((text) => ({ poll_id: poll.id, text })))
        if (optsError) throw new ActionError('DB_ERROR', optsError.message, optsError)

        return poll.id as string
      } catch (e: any) {
        if (e instanceof ActionError) throw e
        throw new ActionError('DB_ERROR', e?.message || 'Failed to create poll', e)
      }
    },

    async updatePoll(pollId: string, input: UpdatePollInput): Promise<string> {
      const payload: Record<string, unknown> = { ...input }
      if ('ends_at' in payload) {
        payload.ends_at = toIsoOrNull(input.ends_at ?? null)
      }
      try {
        const { data, error } = await client
          .from('polls')
          .update(payload)
          .eq('id', pollId)
          .select('id')
          .single()
        if (error) throw new ActionError('DB_ERROR', error.message, error)
        return (data as any)?.id as string
      } catch (e: any) {
        if (e instanceof ActionError) throw e
        throw new ActionError('DB_ERROR', e?.message || 'Failed to update poll', e)
      }
    },

    async deletePoll(pollId: string): Promise<void> {
      try {
        const { error } = await client.from('polls').delete().eq('id', pollId)
        if (error) throw new ActionError('DB_ERROR', error.message, error)
      } catch (e: any) {
        if (e instanceof ActionError) throw e
        throw new ActionError('DB_ERROR', e?.message || 'Failed to delete poll', e)
      }
    },

    async castVote(pollId: string, optionId: string, userId?: string): Promise<void> {
      const uid = userId ?? (await ensureUserId(client))
      try {
        const { error } = await client
          .from('votes')
          .insert({ poll_id: pollId, option_id: optionId, user_id: uid })
        if (error) throw new ActionError('DB_ERROR', error.message, error)
      } catch (e: any) {
        if (e instanceof ActionError) throw e
        throw new ActionError('DB_ERROR', e?.message || 'Failed to cast vote', e)
      }
    },
  }
}

// Default exported functions use the shared client. This preserves existing imports.
const defaultActions = createPollActions()
export const createPoll = defaultActions.createPoll
export const updatePoll = defaultActions.updatePoll
export const deletePoll = defaultActions.deletePoll
export const castVote = defaultActions.castVote
