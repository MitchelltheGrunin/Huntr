import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useApplications(user) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) { setApplications([]); setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    supabase
      .from('applications')
      .select('*')
      .eq('user_id', user.id)
      .order('applied_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (cancelled) return;
        if (err) setError(err.message);
        setApplications(data || []);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [user?.id]);

  async function addApplication(job) {
    setError(null);
    const payload = {
      user_id: user.id,
      job_listing_id: job.id,
      title: job.title,
      company: job.company,
      applied_at: new Date().toISOString(),
      status: 'applied',
    };
    const { data, error: err } = await supabase
      .from('applications')
      .insert(payload)
      .select()
      .single();
    if (err) { setError(err.message); throw err; }
    setApplications((prev) => [data, ...prev]);
    return data;
  }

  return { applications, loading, error, addApplication };
}
