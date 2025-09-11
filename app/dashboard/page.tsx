'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Edit3, Trash2, ExternalLink, Clock, Lock, Globe } from 'lucide-react'

type PollRow = {
  id: string
  title: string
  description: string | null
  created_at: string | null
  created_by: string
  is_public: boolean
  status: 'open' | 'closed'
  ends_at: string | null
  poll_options?: { id: string; text: string }[]
  options?: { id: string; text: string }[]
}

export default function DashboardPage() {
  const auth = useAuth()
  const user = auth?.user
  const router = useRouter()
  const [polls, setPolls] = useState<PollRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [editOpen, setEditOpen] = useState(false)
  const [editing, setEditing] = useState<PollRow | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editIsPublic, setEditIsPublic] = useState(true)
  const [editStatus, setEditStatus] = useState<'open' | 'closed'>('open')
  const [editEndsAt, setEditEndsAt] = useState('')
  const [editOptions, setEditOptions] = useState<{ id?: string; text: string }[]>([])
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingTarget, setDeletingTarget] = useState<PollRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    } else {
      fetchUserPolls()
    }
  }, [user, router])

  const fetchUserPolls = async () => {
    try {
      const { data, error } = await supabase
        .from('polls')
        .select(`
          id,
          title,
          description,
          created_at,
          created_by,
          is_public,
          status,
          ends_at,
          poll_options (id, text)
        `)
        .eq('created_by', user?.id)
        .order('created_at', { ascending: false })
      
      if (error) throw error

      const mapped: PollRow[] = (data || []).map((p: any) => ({
        id: p.id,
        title: p.title,
        description: p.description ?? null,
        created_at: p.created_at ?? null,
        created_by: p.created_by ?? (user?.id || ''),
        is_public: Boolean(p.is_public),
        status: (p.status ?? 'open') as 'open' | 'closed',
        ends_at: p.ends_at ?? null,
        options: p.poll_options || [],
      }))

      setPolls(mapped)
    } catch (err: any) {
      console.error('Error fetching polls:', err)
      setError(err.message || 'Failed to load polls')
    } finally {
      setLoading(false)
    }
  }

  const openEdit = (poll: PollRow) => {
    setEditing(poll)
    setEditTitle(poll.title)
    setEditDescription(poll.description || '')
    setEditIsPublic(poll.is_public)
    setEditStatus(poll.status)
    setEditEndsAt(poll.ends_at ? new Date(poll.ends_at).toISOString().slice(0,16) : '')
    setEditOptions((poll.options || []).map(o => ({ id: o.id, text: o.text })))
    setEditOpen(true)
  }

  const handleUpdate = async () => {
    if (!editing) return
    setError(null)
    const payload: any = {
      title: editTitle.trim(),
      description: editDescription.trim() || null,
      is_public: editIsPublic,
      status: editStatus,
      ends_at: editEndsAt ? new Date(editEndsAt).toISOString() : null,
    }
    try {
      const { error } = await supabase
        .from('polls')
        .update(payload)
        .eq('id', editing.id)
        .select('id')
        .single()
      if (error) throw error
      // Update options (diff: update/insert/delete)
      const original = editing.options || []
      const toUpdate = editOptions.filter(o => o.id && original.find((oo) => oo.id === o.id && oo.text !== o.text))
      const toInsert = editOptions.filter(o => !o.id && o.text.trim() !== '')
      const toDelete = original.filter(oo => !editOptions.find(o => o.id === oo.id))

      if (toUpdate.length > 0) {
        const { error: upErr } = await supabase
          .from('poll_options')
          .upsert(
            toUpdate.map(o => ({ id: o.id, text: o.text })),
            { onConflict: 'id' }
          )
        if (upErr) throw upErr
      }

      if (toInsert.length > 0) {
        const { error: insErr } = await supabase
          .from('poll_options')
          .insert(toInsert.map(o => ({ poll_id: editing.id, text: o.text })))
        if (insErr) throw insErr
      }

      if (toDelete.length > 0) {
        const { error: delErr } = await supabase
          .from('poll_options')
          .delete()
          .in('id', toDelete.map(oo => oo.id))
        if (delErr) throw delErr
      }

      setSuccess('Poll updated')
      setEditOpen(false)
      await fetchUserPolls()
      setTimeout(() => setSuccess(null), 1500)
    } catch (err: any) {
      setError(err.message || 'Failed to update poll')
    }
  }

  const openDelete = (poll: PollRow) => {
    setDeletingTarget(poll)
    setDeleteOpen(true)
  }

  const confirmDelete = async () => {
    if (!deletingTarget) return
    setDeleting(true)
    setError(null)
    try {
      const { error } = await supabase
        .from('polls')
        .delete()
        .eq('id', deletingTarget.id)
      if (error) throw error
      setSuccess('Poll deleted')
      setDeleteOpen(false)
      setDeletingTarget(null)
      await fetchUserPolls()
      setTimeout(() => setSuccess(null), 1500)
    } catch (err: any) {
      setError(err.message || 'Failed to delete poll')
    } finally {
      setDeleting(false)
    }
  }

  const handleDelete = async (poll: PollRow) => {
    const ok = typeof window !== 'undefined' ? window.confirm(`Delete poll "${poll.title}"? This cannot be undone.`) : true
    if (!ok) return
    setError(null)
    try {
      const { error } = await supabase
        .from('polls')
        .delete()
        .eq('id', poll.id)
      if (error) throw error
      setSuccess('Poll deleted')
      await fetchUserPolls()
      setTimeout(() => setSuccess(null), 1500)
    } catch (err: any) {
      setError(err.message || 'Failed to delete poll')
    }
  }

  if (!user) {
    return null
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome, {user.email}</p>
        </div>
        <Link 
          href="/polls/create" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
        >
          Create New Poll
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Your Polls</h2>
        {error && (
          <p className="text-red-500 mb-3">{error}</p>
        )}
        {success && (
          <p className="text-green-600 mb-3">{success}</p>
        )}

        {loading ? (
          <p className="text-gray-500">Loading your polls...</p>
        ) : polls.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">You haven't created any polls yet</p>
            <Link 
              href="/polls/create" 
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Create your first poll
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {polls.map((poll) => {
              const isClosed = poll.status === 'closed' || (poll.ends_at ? new Date(poll.ends_at) < new Date() : false)
              return (
                <div key={poll.id} className="border rounded-lg p-5 hover:shadow-sm transition bg-gradient-to-br from-white to-gray-50">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-lg leading-tight">{poll.title}</h3>
                      {poll.description && (
                        <p className="text-gray-600 mt-1 text-sm line-clamp-2">{poll.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs ${poll.is_public ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-700'}`}>
                        {poll.is_public ? (
                          <span className="inline-flex items-center gap-1"><Globe className="size-3" /> Public</span>
                        ) : (
                          <span className="inline-flex items-center gap-1"><Lock className="size-3" /> Private</span>
                        )}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${isClosed ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {isClosed ? 'Closed' : 'Open'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                    <p>{poll.options?.length || 0} options</p>
                    <p className="inline-flex items-center gap-1">
                      <Clock className="size-3" />
                      {poll.ends_at ? `Ends ${new Date(poll.ends_at).toLocaleString()}` : `Created ${new Date(poll.created_at || '').toLocaleDateString()}`}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <Link href={`/polls/${poll.id}`} className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800">
                      <ExternalLink className="size-4" /> View
                    </Link>
                    <Button variant="outline" className="h-8" onClick={() => openEdit(poll)}>
                      <Edit3 className="size-4 mr-1" /> Edit
                    </Button>
                    <Button variant="outline" className="h-8 text-red-600 border-red-300 hover:bg-red-50" onClick={() => openDelete(poll)}>
                      <Trash2 className="size-4 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Poll</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editTitle">Title</Label>
              <Input id="editTitle" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editDesc">Description</Label>
              <Textarea id="editDesc" rows={3} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="flex items-center gap-2">
                <Checkbox id="editPublic" checked={editIsPublic} onCheckedChange={(v) => setEditIsPublic(Boolean(v))} />
                <Label htmlFor="editPublic">Public</Label>
              </div>
              <div>
                <Label className="mb-1 block">Status</Label>
                <Select value={editStatus} onValueChange={(v: any) => setEditStatus(v)}>
                  <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          <div className="space-y-2">
            <Label htmlFor="editEnds">End date (optional)</Label>
            <Input id="editEnds" type="datetime-local" value={editEndsAt} onChange={(e) => setEditEndsAt(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Options</Label>
            <div className="space-y-2">
              {editOptions.map((opt, idx) => (
                <div key={opt.id || idx} className="flex items-center gap-2">
                  <Input
                    value={opt.text}
                    onChange={(e) => setEditOptions(prev => prev.map((o, i) => i === idx ? { ...o, text: e.target.value } : o))}
                    placeholder={`Option ${idx + 1}`}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditOptions(prev => prev.length > 2 ? prev.filter((_, i) => i !== idx) : prev)}
                    disabled={editOptions.length <= 2}
                  >
                    Remove
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOptions(prev => [...prev, { text: '' }])}
              >
                Add option
              </Button>
            </div>
          </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdate}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete poll</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the poll
              {deletingTarget ? ` "${deletingTarget.title}"` : ''} and its options and votes.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)} disabled={deleting}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
