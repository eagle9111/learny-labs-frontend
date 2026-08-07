import { useState, useEffect, useCallback } from 'react';
import { UserLearningProfile } from '../types/user_profile.types';
import { userProfileService } from '../services/user_profile.service';

export const useLearningProfile = () => {
  const [profile, setProfile] = useState<UserLearningProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await userProfileService.getLearningProfile();
      setProfile(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch learning profile');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (updates: Partial<UserLearningProfile>) => {
    try {
      setError(null);
      const updatedData = await userProfileService.updateLearningProfile(updates);
      setProfile(updatedData);
      return updatedData;
    } catch (err: any) {
      setError(err.message || 'Failed to update learning profile');
      throw err;
    }
  };

  return { profile, isLoading, error, updateProfile, refetch: fetchProfile };
};
