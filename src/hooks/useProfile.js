import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useProfile(user) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single()
      .then(({ data, error: err }) => {
        if (cancelled) return;
        if (err && err.code !== 'PGRST116') setError(err.message); // PGRST116 = no rows
        setProfile(data || null);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [user?.id]);

  async function saveProfile(updates) {
    setError(null);
    const payload = { ...updates, user_id: user.id, updated_at: new Date().toISOString() };
    const { data, error: err } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'user_id' })
      .select()
      .single();
    if (err) { setError(err.message); throw err; }
    setProfile(data);
    return data;
  }

  return { profile, loading, error, saveProfile };
}
