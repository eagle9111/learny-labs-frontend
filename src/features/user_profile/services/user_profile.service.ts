import { getRequest, putRequest } from '@/core/apis/api_helpers';
import { UserLearningProfile, UserPersonaProfile } from '../types/user_profile.types';

export const userProfileService = {
  getLearningProfile: async (): Promise<UserLearningProfile> => {
    return await getRequest<UserLearningProfile>('/learning-profile');
  },
  
  updateLearningProfile: async (data: Partial<UserLearningProfile>): Promise<UserLearningProfile> => {
    return await putRequest<UserLearningProfile>('/learning-profile', data);
  },

  getPersonaProfile: async (): Promise<UserPersonaProfile> => {
    return await getRequest<UserPersonaProfile>('/persona');
  },
  
  updatePersonaProfile: async (data: Partial<UserPersonaProfile>): Promise<UserPersonaProfile> => {
    return await putRequest<UserPersonaProfile>('/persona', data);
  }
};
