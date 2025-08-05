export type Agent = {
  id: string
  name: string
  image: string
  description?: string
  official?: boolean
  visit_link?: string
  register_link?: string
}

export async function fetchAgents(): Promise<Agent[]> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL
  const res = await fetch(`${API_URL}/api/agents`, { cache: 'no-store' })
  return res.ok ? await res.json() : []
}