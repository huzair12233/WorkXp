import { redirect } from 'next/navigation';

// Root → proxy.ts handles auth:
//   authenticated  → /dashboard
//   unauthenticated → /login  (proxy redirects from /dashboard)
export default function Home() {
  redirect('/dashboard');
}
