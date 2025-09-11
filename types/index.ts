export interface Poll {
  id?: string
  title: string
  description?: string
  options: PollOption[]
  created_by: string
  created_at?: string
}

export interface PollOption {
  id?: string
  text: string
  poll_id?: string
  votes?: number
}