import { useState } from 'react';
import { useAuthStore } from '@/core/store/authStore';
import { authService } from '@/features/auth/services/auth.service';
import axios from 'axios';

export const useOrgSettings = () => {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [orgName, setOrgName] = useState(user?.organization?.org_name || '');
  const [adminName, setAdminName] = useState(user?.full_name || '');
  const [websiteUrl, setWebsiteUrl] = useState(user?.organization?.website_url || '');
  const [logoUrl, setLogoUrl] = useState(user?.organization?.logo_url || '');
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleLogoSelected = (file: File | null) => {
    setLogoFile(file);
    if (!file) {
      setLogoUrl('');
    }
    if (error) setError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim()) {
      setError('Organization name cannot be empty');
      return;
    }
    if (!logoUrl && !logoFile) {
      setError('Organization logo is required');
      return;
    }

    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      let finalLogoUrl = logoUrl;

      // If a new logo file was selected, upload it first
      if (logoFile) {
        const uploadRes = await authService.uploadLogo(logoFile);
        finalLogoUrl = uploadRes.url;
        setLogoUrl(uploadRes.url);
      }

      const updatedUser = await authService.updateOrganization({
        org_name: orgName.trim(),
        personal_name: adminName.trim() || undefined,
        website_url: websiteUrl.trim() || undefined,
        logo_url: finalLogoUrl || undefined,
      });

      setUser(updatedUser);
      setSuccessMessage('Organization settings updated successfully');
      setLogoFile(null);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || 'Failed to update organization settings');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to update organization settings. Please try again.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isOrg: !!user?.organization,
    orgName,
    setOrgName,
    adminName,
    setAdminName,
    websiteUrl,
    setWebsiteUrl,
    logoUrl,
    loginEmail: user?.email || '',
    verificationEmail: user?.organization?.verification_email || '',
    isVerified: user?.organization?.is_verified ?? false,
    maxStudents: user?.organization?.max_students || 50,
    handleLogoSelected,
    isSaving,
    error,
    successMessage,
    handleSave,
  };
};
