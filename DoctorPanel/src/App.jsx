import React, { useState, useEffect } from 'react';
import DoctorDashboard from './Components/Dashboard';
import AuthPage from './Context/AuthPage';
import InstantApprove from './Components/InstantApprove';
import { supabase } from './Supabase_client';

const App = () => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for One-Click Instant Approval link in URL query params
  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const approveId = urlParams ? (urlParams.get('approve') || urlParams.get('confirm') || urlParams.get('pid')) : null;
  const autoApprove = urlParams ? (urlParams.get('auto') === '1' || urlParams.get('auto') === 'true') : false;

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // If opening an instant approval link, serve the confirmation card without requiring prior login
  if (approveId) {
    return <InstantApprove appointmentId={approveId} autoApprove={autoApprove} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  return session ? <DoctorDashboard session={session} /> : <AuthPage />;
};

export default App;
