import { getRequest, postRequest, patchRequest, deleteRequest, AxiosProgressEvent } from '@/core/apis/api_helpers';
import { Project, Session, ProjectDocument } from '../interfaces/session.interface';

export const fetchUserProjects = async (): Promise<Project[]> => {
  return getRequest<Project[]>('/projects/');
};

export const fetchProject = async (id: string): Promise<Project> => {
  return getRequest<Project>(`/projects/${id}`);
};

export const createProject = async (payload: Record<string, unknown>): Promise<Project> => {
  return postRequest<Project, Record<string, unknown>>('/projects/', payload);
};

export const updateProject = async (id: string, payload: Record<string, unknown>): Promise<Project> => {
  return patchRequest<Project, Record<string, unknown>>(`/projects/${id}`, payload);
};

export const deleteProjectAPI = async (id: string): Promise<unknown> => {
  return deleteRequest<unknown>(`/projects/${id}`);
};

export const createProjectSession = async (
  projectId: string, 
  payload: { name: string; max_time_minutes?: number; learning_goal: string }
): Promise<Session> => {
  return postRequest<Session, Record<string, unknown>>(`/projects/${projectId}/sessions`, payload);
};

export const fetchProjectSessions = async (projectId: string): Promise<Session[]> => {
  return getRequest<Session[]>(`/projects/${projectId}/sessions`);
};

export const uploadProjectDocument = async (
  file: File, 
  projectId?: string | null, 
  onUploadProgress?: (progressEvent: AxiosProgressEvent) => void
): Promise<ProjectDocument> => {
  const formData = new FormData();
  formData.append('file', file);
  if (projectId && projectId !== 'undefined' && projectId !== 'null') {
    formData.append('project_id', projectId);
  }
  return postRequest<ProjectDocument, FormData>('/documents/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress
  });
};

export const fetchProjectDocuments = async (projectId: string): Promise<ProjectDocument[]> => {
  return getRequest<ProjectDocument[]>(`/projects/${projectId}/documents`);
};

export const fetchProjectReports = async (projectId: string, timeFilter: string = 'all_time', sortOrder: string = 'newest'): Promise<any> => {
  return getRequest<any>(`/projects/${projectId}/reports?time_filter=${timeFilter}&sort_order=${sortOrder}`);
};
