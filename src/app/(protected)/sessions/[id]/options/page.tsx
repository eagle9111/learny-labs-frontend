'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ProjectDetailsScreen } from '@/features/project_details/views/ProjectDetailsScreen/ProjectDetailsScreen';
import { projectDetailsApiService } from '@/features/project_details/services/project_details_api.service';
import { Project } from '@/core/interfaces/session.interface';
import { Loader2 } from 'lucide-react';

export default function SessionOptionsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProjectDetails = () => {
    if (!id) return;
    setLoading(true);
    projectDetailsApiService.fetchProject(id)
      .then((projectData) => {
        setProject(projectData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        router.push('/');
      });
  };

  useEffect(() => {
    loadProjectDetails();
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', background: 'var(--color-surface-base)' }}>
        <Loader2 className="animate-spin" size={32} color="var(--color-brand-primary)" />
      </div>
    );
  }

  if (!project) return null;

  return <ProjectDetailsScreen project={project} onUpdate={(updatedProject) => setProject(updatedProject)} />;
}
