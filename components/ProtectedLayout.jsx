"use client";

import Sidebar from '@/components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ProtectedLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, router, loading]);

  if (loading) return null;
  if (!user) return null;

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Sidebar />
      </aside>
      <main className="container">
        <div id="app-content">{children}</div>
      </main>
    </div>
  );
}
