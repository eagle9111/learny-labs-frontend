import { useState, useEffect, useCallback } from 'react';
import { UserLearningProfile } from '../types/user_profile.types';
import { userProfileService } from '../services/user_profile.service';

export const useLearningProfile = () => {
  const [profile, setProfile] = useState<UserLearningProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      setError(null);
      const data = await userProfileService.getLearningProfile();
      setProfile(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to fetch learning profile');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const runFetch = async () => {
      try {
        setError(null);
        const data = await userProfileService.getLearningProfile();
        if (isMounted) setProfile(data);
      } catch (err: unknown) {
        if (isMounted) {
          if (err instanceof Error) setError(err.message);
          else setError('Failed to fetch learning profile');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    runFetch();
    return () => { isMounted = false; };
  }, []);

  const updateProfile = async (updates: Partial<UserLearningProfile>) => {
    try {
      setError(null);
      const updatedData = await userProfileService.updateLearningProfile(updates);
      setProfile(updatedData);
      return updatedData;
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to update learning profile');
      }
      throw err;
    }
  };

  return { profile, isLoading, error, updateProfile, refetch: fetchProfile };
};
