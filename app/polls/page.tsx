'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

type PublicPoll = {
  id: string
  title: string
  description: string | null
  created_at: string | null
}

export default function PollsListPage() {
  const auth = useAuth()
  const user = auth?.user
  const [polls, setPolls] = useState<PublicPoll[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPublicPolls = async () => {
      try {
        const { data, error } = await supabase
          .from('polls')
          .select('id, title, description, created_at')
          .eq('is_public', true)
          .order('created_at', { ascending: false })

        if (error) throw error
        setPolls(data || [])
      } catch (err: any) {
        setError(err.message || 'Failed to load polls')
      } finally {
        setLoading(false)
      }
    }

    fetchPublicPolls()
  }, [])

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Public Polls</h1>
        {user && (
          <Link
            href="/polls/create"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
          >
            Create Poll
          </Link>
        )}
      </div>

      {loading && <p className="text-gray-600">Loading polls...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && polls.length === 0 && (
        <p className="text-gray-600">No public polls yet.</p>
      )}

      {!loading && !error && polls.length > 0 && (
        <div className="space-y-4">
          {polls.map((poll) => (
            <div key={poll.id} className="border rounded-md p-4 hover:bg-gray-50">
              <Link href={`/polls/${poll.id}`} className="block">
                <h3 className="font-medium text-lg">{poll.title}</h3>
                {poll.description && (
                  <p className="text-gray-600 mt-1 text-sm">{poll.description}</p>
                )}
                <p className="text-sm text-gray-500 mt-2">
                  Created: {poll.created_at ? new Date(poll.created_at).toLocaleString() : 'N/A'}
                </p>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

