import { supabase } from '@/lib/supabase'

export type CreatePollInput = {
  title: string
  description?: string | null
  is_public?: boolean
  ends_at?: string | Date | null
  options: string[]
  created_by: string
}

export async function createPoll(input: CreatePollInput) {
  const {
    title,
    description = null,
    is_public = true,
    ends_at = null,
    options,
    created_by,
  } = input

  if (!title?.trim()) throw new Error('Title is required')
  const cleanOptions = (options || []).map((o) => o.trim()).filter(Boolean)
  if (cleanOptions.length < 2) throw new Error('At least two options are required')

  const { data: poll, error: pollError } = await supabase
    .from('polls')
    .insert({
      title,
      description,
      is_public,
      created_by,
      ends_at: ends_at ? new Date(ends_at).toISOString() : null,
    })
    .select()
    .single()
  if (pollError) throw pollError

  const { error: optsError } = await supabase
    .from('poll_options')
    .insert(cleanOptions.map((text) => ({ poll_id: poll.id, text })))
  if (optsError) throw optsError

  return poll.id as string
}

export type UpdatePollInput = {
  title?: string
  description?: string | null
  is_public?: boolean
  status?: 'open' | 'closed'
  ends_at?: string | Date | null
}

export async function updatePoll(pollId: string, input: UpdatePollInput) {
  const payload: any = { ...input }
  if ('ends_at' in payload) {
    payload.ends_at = payload.ends_at ? new Date(payload.ends_at).toISOString() : null
  }
  const { data, error } = await supabase
    .from('polls')
    .update(payload)
    .eq('id', pollId)
    .select('id')
    .single()
  if (error) throw error
  return data?.id as string
}

export async function deletePoll(pollId: string) {
  const { error } = await supabase.from('polls').delete().eq('id', pollId)
  if (error) throw error
}

export async function castVote(pollId: string, optionId: string, userId: string) {
  const { error } = await supabase
    .from('votes')
    .insert({ poll_id: pollId, option_id: optionId, user_id: userId })
  if (error) throw error
}

