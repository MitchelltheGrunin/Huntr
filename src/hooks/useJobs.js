import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useJobs(user) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadJobs = useCallback(async () => {
    if (!user) { setJobs([]); setLoading(false); return; }
    setLoading(true);
    setError(null);

    // Load applied job_listing IDs so we can exclude them
    const { data: applied } = await supabase
      .from('applications')
      .select('job_listing_id')
      .eq('user_id', user.id);

    const appliedIds = (applied || []).map((a) => a.job_listing_id);

    let query = supabase
      .from('job_listings')
      .select('*')
      .eq('user_id', user.id)
      .order('match_score', { ascending: false })
      .limit(50);

    if (appliedIds.length > 0) {
      query = query.not('id', 'in', `(${appliedIds.join(',')})`);
    }

    const { data, error: err } = await query;
    if (err) setError(err.message);
    setJobs(data || []);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { loadJobs(); }, [loadJobs]);

  // Remove a job from the local list immediately (called after marking applied)
  function removeJob(jobId) {
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
  }

  return { jobs, loading, error, reload: loadJobs, removeJob };
}
