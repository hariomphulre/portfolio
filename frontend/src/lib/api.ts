const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  website: string;
};

export async function sendContactMessage(payload: ContactPayload): Promise<void> {
  const response = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(12_000),
  });

  if (response.ok) return;

  if (response.status === 429) {
    throw new Error('Too many messages were sent from this network. Please try again later.');
  }

  if (response.status === 400) {
    throw new Error('Please check your details and try again.');
  }

  throw new Error('The message could not be sent right now. Please try again later.');
}
