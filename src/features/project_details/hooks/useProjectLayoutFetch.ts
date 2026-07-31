import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { projectDetailsApiService } from '../services/project_details_api.service';
import { useProjectDetailsStore } from '../store/projectDetailsStore';

export const useProjectLayoutFetch = () => {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const project = useProjectDetailsStore((state) => state.project);
  const setProject = useProjectDetailsStore((state) => state.setProject);
  const fetchOptions = useProjectDetailsStore((state) => state.fetchOptions);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    // Also fetch options when layout loads
    fetchOptions();
    projectDetailsApiService.fetchProject(id)
      .then((projectData) => {
        setProject(projectData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        router.push('/');
      });
    
    // Cleanup project on unmount
    return () => setProject(null);
  }, [id, router, setProject, fetchOptions]);

  return {
    project,
    setProject,
    loading,
    id,
  };
};
