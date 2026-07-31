'use client';

import React, { createContext, useContext, useState } from 'react';
import { Project } from '@/core/interfaces/session.interface';
import { useProjectDetails } from '../hooks/useProjectDetails';

type ProjectDetailsHook = ReturnType<typeof useProjectDetails>;

interface ProjectDetailsContextValue extends ProjectDetailsHook {
  project: Project;
  setProject: React.Dispatch<React.SetStateAction<Project | null>>;
}

const ProjectDetailsContext = createContext<ProjectDetailsContextValue | undefined>(undefined);

export const useProjectDetailsContext = () => {
  const context = useContext(ProjectDetailsContext);
  if (!context) {
    throw new Error('useProjectDetailsContext must be used within a ProjectDetailsProvider');
  }
  return context;
};

export const ProjectDetailsProvider: React.FC<{ 
  project: Project; 
  setProject: React.Dispatch<React.SetStateAction<Project | null>>;
  children: React.ReactNode; 
}> = ({ project, setProject, children }) => {
  const projectDetails = useProjectDetails(project, (updated) => setProject(updated));

  return (
    <ProjectDetailsContext.Provider value={{ ...projectDetails, project, setProject }}>
      {children}
    </ProjectDetailsContext.Provider>
  );
};
