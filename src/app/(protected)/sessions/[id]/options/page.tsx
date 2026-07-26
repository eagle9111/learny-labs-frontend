'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { SessionDetailsScreen } from '@/features/session_details/views/SessionDetailsScreen/SessionDetailsScreen';
import { sessionDetailsApiService } from '@/features/session_details/services/session_details_api.service';
import { Session } from '@/core/interfaces/session.interface';
import { Loader2 } from 'lucide-react';

export default function SessionOptionsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      sessionDetailsApiService.fetchSession(id),
      sessionDetailsApiService.fetchSessionQuestionAnalyzer(id).catch(() => null),
      sessionDetailsApiService.fetchSessionTranscripts(id).catch(() => [])
    ])
      .then(([sessionData, analyzerData, transcriptsData]) => {
        setSession({ 
          ...sessionData, 
          documents: sessionData.documents || [], 
          question_analyzer: analyzerData || undefined,
          transcripts: transcriptsData
        });
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        router.push('/');
      });
  }, [id, router]);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', background: 'var(--color-surface-base)' }}>
        <Loader2 className="animate-spin" size={32} color="var(--color-brand-primary)" />
      </div>
    );
  }

  if (!session) return null;

  return <SessionDetailsScreen session={session} onUpdate={(s) => setSession(s)} />;
}
