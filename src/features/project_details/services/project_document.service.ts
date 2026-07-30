import { ProjectDocument } from '@/core/interfaces/session.interface';
import { projectDetailsApiService } from './project_details_api.service';

export class ProjectDocumentService {
  public static async loadDocuments(projectId: string): Promise<ProjectDocument[]> {
    return await projectDetailsApiService.fetchProjectDocuments(projectId);
  }

  public static addDocument(currentDocs: ProjectDocument[], newDoc: ProjectDocument): ProjectDocument[] {
    return [...currentDocs, newDoc];
  }

  public static async removeDocument(currentDocs: ProjectDocument[], index: number): Promise<ProjectDocument[]> {
    const docToRemove = currentDocs[index];
    if (docToRemove && docToRemove.id) {
      await projectDetailsApiService.deleteDocument(docToRemove.id);
    }
    return currentDocs.filter((_, i) => i !== index);
  }
}
