import { getRequest, postRequest, patchRequest, deleteRequest, AxiosProgressEvent } from '@/core/apis/api_helpers';
import { Session, SessionTranscript, SessionBoardNote, ProjectDocument, PaginatedTranscriptsResponse, SessionImage, SessionDiagram, PaginatedSessionImagesResponse, PaginatedSessionDiagramsResponse } from '../interfaces/session.interface';
import { SessionOptions } from '../interfaces/session-ui.interface';

export const uploadDocument = async (
  file: File, 
  sessionId?: string | null, 
  onUploadProgress?: (progressEvent: AxiosProgressEvent) => void
): Promise<unknown> => {
  const formData = new FormData();
  formData.append('file', file);
  if (sessionId && sessionId !== 'undefined' && sessionId !== 'null') {
    formData.append('session_id', sessionId);
  }
  return postRequest<unknown, FormData>('/documents/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress
  });
};

export const createSession = async (payload: Record<string, unknown>): Promise<Session> => {
  return postRequest<Session, Record<string, unknown>>('/sessions/', payload);
};

// Singleton cache — one request shared by all callers (useSessionSetup, useProjectOverview, useProjectAnalyzer, etc.)
let _optionsCache: SessionOptions | null = null;
let _optionsFlight: Promise<SessionOptions> | null = null;

export const fetchSessionOptions = async (): Promise<SessionOptions> => {
  if (_optionsCache) return _optionsCache;
  if (_optionsFlight) return _optionsFlight;
  _optionsFlight = getRequest<SessionOptions>('/sessions/options').then((data) => {
    _optionsCache = data;
    _optionsFlight = null;
    return data;
  });
  return _optionsFlight;
};

/** Call this if you need fresh options (e.g. after admin changes). */
export const clearSessionOptionsCache = () => {
  _optionsCache = null;
  _optionsFlight = null;
};

export const fetchSession = async (id: string): Promise<Session> => {
  return getRequest<Session>(`/sessions/${id}`);
};

export const fetchUserSessions = async (): Promise<Session[]> => {
  return getRequest<Session[]>('/sessions/');
};

export const updateSession = async (id: string, payload: Record<string, unknown>): Promise<Session> => {
  return patchRequest<Session, Record<string, unknown>>(`/sessions/${id}`, payload);
};

export const completeSessionAPI = async (id: string): Promise<unknown> => {
  return postRequest<unknown, undefined>(`/sessions/${id}/complete`);
};

export const deleteDocumentAPI = async (documentId: string): Promise<unknown> => {
  return deleteRequest<unknown>(`/documents/${documentId}`);
};

export const clearSessionTranscriptsAPI = async (id: string): Promise<unknown> => {
  return deleteRequest<unknown>(`/sessions/${id}/transcripts`);
};

export const fetchSessionTranscripts = async (
  id: string,
  params?: {
    page?: number;
    page_size?: number;
    sender?: string;
    time_filter?: string;
    order?: string;
  }
): Promise<SessionTranscript[] | PaginatedTranscriptsResponse> => {
  let url = `/sessions/${id}/transcripts`;
  if (params) {
    const query = new URLSearchParams();
    if (params.page !== undefined) query.append('page', params.page.toString());
    if (params.page_size !== undefined) query.append('page_size', params.page_size.toString());
    if (params.sender) query.append('sender', params.sender);
    if (params.time_filter) query.append('time_filter', params.time_filter);
    if (params.order) query.append('order', params.order);
    
    const queryString = query.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }
  return getRequest<SessionTranscript[] | PaginatedTranscriptsResponse>(url);
};

export const fetchSessionBoardNotes = async (id: string): Promise<SessionBoardNote[]> => {
  return getRequest<SessionBoardNote[]>(`/sessions/${id}/board-notes`);
};

export const fetchSessionActiveBoardItemsAPI = async (id: string): Promise<any[]> => {
  return getRequest<any[]>(`/classroom/${id}/active_board_items`);
};

export const triggerSessionIdlePingAPI = async (id: string): Promise<unknown> => {
  return postRequest<unknown, undefined>(`/classroom/${id}/idle_ping`, undefined);
};

export const fetchSessionDocuments = async (id: string): Promise<ProjectDocument[]> => {
  return getRequest<ProjectDocument[]>(`/sessions/${id}/documents`);
};

export const deleteSessionAPI = async (id: string): Promise<unknown> => {
  return deleteRequest<unknown>(`/sessions/${id}`);
};

export const downloadSessionTranscriptsExport = async (id: string, format: string): Promise<Blob> => {
  return getRequest<Blob>(`/sessions/${id}/transcripts/export?format=${format}`, {
    responseType: 'blob'
  });
};

export const fetchSessionImages = async (
  id: string,
  page = 1,
  pageSize = 12
): Promise<PaginatedSessionImagesResponse> => {
  return getRequest<PaginatedSessionImagesResponse>(
    `/sessions/${id}/media/images?page=${page}&page_size=${pageSize}`
  );
};

export const deleteSessionImage = async (sessionId: string, imageId: string): Promise<unknown> => {
  return deleteRequest<unknown>(`/sessions/${sessionId}/media/images/${imageId}`);
};

export const deleteBatchSessionImages = async (sessionId: string, imageIds: string[]): Promise<unknown> => {
  return postRequest<unknown, { image_ids: string[] }>(`/sessions/${sessionId}/media/images/delete-batch`, {
    image_ids: imageIds
  });
};

export const fetchSessionDiagrams = async (
  id: string,
  page = 1,
  pageSize = 10,
  contentType?: string
): Promise<PaginatedSessionDiagramsResponse> => {
  const typeParam = contentType ? `&content_type=${contentType}` : '';
  return getRequest<PaginatedSessionDiagramsResponse>(
    `/sessions/${id}/media/diagrams?page=${page}&page_size=${pageSize}${typeParam}`
  );
};

export const fetchSessionSimulations = async (
  id: string,
  page = 1,
  pageSize = 10
): Promise<PaginatedSessionDiagramsResponse> => {
  return getRequest<PaginatedSessionDiagramsResponse>(
    `/sessions/${id}/media/simulations?page=${page}&page_size=${pageSize}`
  );
};

export const transcribeAudioAPI = async (audioBlob: Blob, language?: string): Promise<{ text: string }> => {
  const formData = new FormData();
  formData.append('file', audioBlob, 'speech.wav');
  if (language) {
    formData.append('language', language);
  }
  return postRequest<{ text: string }, FormData>('/classroom/transcribe', formData);
};



