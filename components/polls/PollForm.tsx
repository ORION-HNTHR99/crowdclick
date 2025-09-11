'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'

interface PollOption {
  id: string
  text: string
}

export default function PollForm() {
  const auth = useAuth()
  const user = auth?.user
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [endsAt, setEndsAt] = useState('')
  const [options, setOptions] = useState<PollOption[]>([
    { id: '1', text: '' },
    { id: '2', text: '' }
  ])
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  const handleOptionChange = (id: string, value: string) => {
    setOptions(options.map(option => 
      option.id === id ? { ...option, text: value } : option
    ))
  }

  const addOption = () => {
    setOptions([...options, { id: Date.now().toString(), text: '' }])
  }

  const removeOption = (id: string) => {
    if (options.length > 2) {
      setOptions(options.filter(option => option.id !== id))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    // Validate form
    if (!title.trim()) {
      setError('Poll title is required')
      setIsSubmitting(false)
      return
    }

    // Validate options
    const validOptions = options.filter(option => option.text.trim() !== '')
    if (validOptions.length < 2) {
      setError('At least two valid options are required')
      setIsSubmitting(false)
      return
    }

    try {
      // Insert poll into database
      const { data: poll, error: pollError } = await supabase
        .from('polls')
        .insert({
          title,
          description,
          created_by: user?.id,
          is_public: isPublic,
          ends_at: endsAt ? new Date(endsAt).toISOString() : null
        })
        .select()
        .single()

      if (pollError) throw pollError

      // Insert options
      const { error: optionsError } = await supabase
        .from('poll_options')
        .insert(
          validOptions.map(option => ({
            poll_id: poll.id,
            text: option.text
          }))
        )

      if (optionsError) throw optionsError

      // Show success and redirect to /polls
      setSuccess('Poll created! Redirecting to polls list...')
      setTimeout(() => {
        router.push('/polls')
      }, 1200)
    } catch (error: any) {
      setError(error.message || 'Failed to create poll')
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div className="space-y-2">
        <Label htmlFor="title">Poll Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter your question"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description (Optional)</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add more details about your poll"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-center gap-2 mt-2">
          <Checkbox id="isPublic" checked={isPublic} onCheckedChange={(v) => setIsPublic(Boolean(v))} />
          <Label htmlFor="isPublic">Public poll</Label>
        </div>
        <div className="space-y-2">
          <Label htmlFor="endsAt">End date (optional)</Label>
          <Input
            id="endsAt"
            type="datetime-local"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        <Label>Options</Label>
        {options.map((option) => (
          <div key={option.id} className="flex items-center gap-2">
            <Input
              value={option.text}
              onChange={(e) => handleOptionChange(option.id, e.target.value)}
              placeholder="Enter an option"
              required
            />
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => removeOption(option.id)}
              disabled={options.length <= 2}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button 
          type="button" 
          variant="outline" 
          onClick={addOption}
        >
          Add Option
        </Button>
      </div>

      {error && <p className="text-red-500">{error}</p>}
      {success && <p className="text-green-600 font-medium">{success}</p>}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating Poll...' : 'Create Poll'}
      </Button>
    </form>
  )
}
