import { useState, useEffect, useCallback } from 'react';
import { UserPersonaProfile } from '../types/user_profile.types';
import { userProfileService } from '../services/user_profile.service';

export const usePersonaProfile = () => {
  const [profile, setProfile] = useState<UserPersonaProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await userProfileService.getPersonaProfile();
      setProfile(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch persona profile');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (updates: Partial<UserPersonaProfile>) => {
    try {
      setError(null);
      const updatedData = await userProfileService.updatePersonaProfile(updates);
      setProfile(updatedData);
      return updatedData;
    } catch (err: any) {
      setError(err.message || 'Failed to update persona profile');
      throw err;
    }
  };

  return { profile, isLoading, error, updateProfile, refetch: fetchProfile };
};
