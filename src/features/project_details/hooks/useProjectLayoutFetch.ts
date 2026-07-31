import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { Project } from '@/core/interfaces/session.interface';

export const useProjectLayoutFetch = () => {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, [id, router]);

  return {
    project,
    setProject,
    loading,
    id,
  };
};
