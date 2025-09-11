'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Poll } from '@/types'

const PollPage = () => {
  const params = useParams<{ id: string }>()
  const id = params.id
  const { user } = useAuth() || {}
  const [poll, setPoll] = useState<Poll | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedOption, setSelectedOption] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)
  const [hasVoted, setHasVoted] = useState(false)
  const [results, setResults] = useState<Record<string, number>>({})
  const [success, setSuccess] = useState<string | null>(null)
  const [showThanks, setShowThanks] = useState(false)

  useEffect(() => {
    const fetchPoll = async () => {
      try {
        const { data, error } = await supabase
          .from('polls')
          .select('*, poll_options(*)')
          .eq('id', id)
          .single()

        if (error) throw error
        // Map Supabase shape (poll_options) into our Poll type (options)
        setPoll({
          id: data.id,
          title: data.title,
          description: data.description,
          created_by: data.created_by,
          created_at: data.created_at,
          options: (data.poll_options || []).map((o: any) => ({ id: o.id, text: o.text, poll_id: data.id })),
        })
      } catch (error: any) {
        // Fallback to mock data for demo when fetch fails
        setPoll({
          id: String(id),
          title: 'Sample Poll (Demo)',
          description: 'Would you like to see mock data fallback? ',
          created_by: 'demo',
          options: [
            { id: 'opt_yes', text: 'Yes' },
            { id: 'opt_no', text: 'No' },
            { id: 'opt_maybe', text: 'Maybe' },
          ],
        })
        setError(null)
      } finally {
        setLoading(false)
      }
    }

    fetchPoll()
  }, [id])

  useEffect(() => {
    const checkVoteAndLoadResults = async () => {
      if (!id) return
      try {
        // Check if current user has voted
        if (user?.id) {
          const { data, error } = await supabase
            .from('votes')
            .select('id')
            .eq('poll_id', id)
            .eq('user_id', user.id)
            .maybeSingle()
          if (!error && data) setHasVoted(true)
        }

        // Try public aggregated results via RPC if available
        // Fallback to view for creators; otherwise skip
        let counts: Record<string, number> = {}
        const tryRpc = await supabase.rpc('get_public_poll_results', { p_poll_id: id })
        if (tryRpc.data && Array.isArray(tryRpc.data)) {
          for (const row of tryRpc.data as any[]) {
            counts[row.option_id] = Number(row.votes_count) || 0
          }
          setResults(counts)
          return
        }
        // Fallback: if creator, read from view
        if (user?.id && poll) {
          const { data: me } = await supabase.auth.getUser()
          if (poll.created_by === me?.user?.id) {
            const { data } = await supabase
              .from('poll_results')
              .select('*')
              .eq('poll_id', id)
            if (data) {
              const c: Record<string, number> = {}
              for (const row of data as any[]) c[row.option_id] = Number(row.votes_count) || 0
              setResults(c)
            }
          }
        }
      } catch (e) {
        // ignore silently for public users without access to votes
      }
    }
    checkVoteAndLoadResults()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?.id, poll?.created_by])

  useEffect(() => {
    // Realtime subscription to votes for this poll
    if (!id) return
    const channel = supabase
      .channel(`poll-votes-${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'votes', filter: `poll_id=eq.${id}` }, (payload) => {
        const optionId = (payload.new as any).option_id as string
        setResults((prev) => ({ ...prev, [optionId]: (prev[optionId] || 0) + 1 }))
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [id])

  const totalVotes = useMemo(() => Object.values(results).reduce((a, b) => a + b, 0), [results])

  const handleVote = async () => {
    if (!user?.id) {
      setError('You must be logged in to vote.')
      return
    }
    if (!selectedOption) return
    setSubmitting(true)
    setError(null)
    try {
      const { error } = await supabase
        .from('votes')
        .insert({ poll_id: id, option_id: selectedOption, user_id: user.id })
      if (error) throw error
      setHasVoted(true)
      setSuccess('Vote recorded!')
      setShowThanks(true)
      setTimeout(() => setSuccess(null), 1500)
      // Update results locally
      setResults((prev) => ({ ...prev, [selectedOption]: (prev[selectedOption] || 0) + 1 }))
    } catch (e: any) {
      setError(e.message || 'Failed to vote')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  if (!poll) return <div>Poll not found.</div>

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">{poll.title}</h1>
      {poll.description && <p className="mb-6 text-gray-600">{poll.description}</p>}

      {error && <p className="text-red-500 mb-3">{error}</p>}
      {success && <p className="text-green-600 mb-3">{success}</p>}

      {!showThanks ? (
        <div className="rounded-lg border p-5 bg-white">
          <h2 className="font-semibold mb-3">Options</h2>
          <RadioGroup value={selectedOption} onValueChange={setSelectedOption} className="space-y-3">
            {poll.options?.map((opt) => (
              <div key={opt.id} className="flex items-center justify-between gap-3 rounded-md border px-3 py-2">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value={opt.id as string} id={`opt-${opt.id}`} />
                  <Label htmlFor={`opt-${opt.id}`}>{opt.text}</Label>
                </div>
                {totalVotes > 0 && (
                  <span className="text-sm text-gray-600">
                    {Math.round(((results[opt.id as string] || 0) / Math.max(totalVotes, 1)) * 100)}%
                  </span>
                )}
              </div>
            ))}
          </RadioGroup>
          <div className="mt-4">
            <Button onClick={handleVote} disabled={submitting || !selectedOption || hasVoted}>
              {hasVoted ? 'You already voted' : submitting ? 'Submitting…' : 'Vote'}
            </Button>
            {totalVotes > 0 && (
              <span className="ml-3 text-sm text-gray-500">Total votes: {totalVotes}</span>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-lg border p-6 bg-white">
          <h2 className="font-semibold text-green-700">Thank you for voting!</h2>
          <p className="text-sm text-gray-600 mt-1">Here are the current results:</p>
          <div className="mt-4 space-y-2">
            {poll.options?.map((opt) => {
              const count = results[opt.id as string] || 0
              const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0
              return (
                <div key={opt.id} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{opt.text}</span>
                    <span className="text-gray-600">{count} • {pct}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded">
                    <div className="h-2 bg-blue-500 rounded" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-4">
            <Button variant="outline" onClick={() => window.location.assign('/polls')}>Back to Polls</Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default PollPage
