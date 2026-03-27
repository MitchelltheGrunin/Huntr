import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { generateResume, generateCoverLetter } from '../lib/claude';

export function useGeneration(user) {
  const [result, setResult] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);

  async function generate(type, profile, job) {
    setGenerating(true);
    setError(null);
    setResult('');
    try {
      const content =
        type === 'resume'
          ? await generateResume(profile, job)
          : await generateCoverLetter(profile, job);

      // Persist to Supabase
      await supabase.from('generated_documents').insert({
        user_id: user.id,
        job_listing_id: job.id,
        type,
        content,
        model: 'claude-opus-4-5',
      });

      setResult(content);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  function clear() {
    setResult('');
    setError(null);
  }

  return { result, generating, error, generate, clear };
}
