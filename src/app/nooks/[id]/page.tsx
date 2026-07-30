import NookDetailsClient from './NookDetailsClient';
import { BACKEND_API_URL } from '@/lib/config';

export default async function NookDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let nook = null;
  let error = null;

  try {
    // Perform server-side fetch from the Express API endpoint
    const res = await fetch(`${BACKEND_API_URL}/api/nooks/${id}`, {
      cache: 'no-store'
    });

    if (res.status === 404) {
      error = "Workspace not found. It may have been deleted.";
    } else if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      error = errData.error || "Failed to retrieve nook details.";
    } else {
      nook = await res.json();
    }
  } catch (err) {
    console.error("Fetch details error:", err);
    error = "Network error: Could not connect to backend server.";
  }

  return <NookDetailsClient id={id} initialNook={nook} initialError={error} />;
}
