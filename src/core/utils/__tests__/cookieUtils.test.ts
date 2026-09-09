import { describe, it, expect, beforeEach, vi } from 'vitest';
import { extractRootDomain, getCookie, setCookie, clearCookie } from '../cookieUtils';
import { userTokenStorage } from '../tokenStorage';
import { adminTokenStorage } from '@/core/apis/adminAuth.api';

describe('Cross-Subdomain Cookie & Token Storage', () => {
  describe('extractRootDomain', () => {
    it('returns empty string for localhost, IP addresses, Vercel and ngrok', () => {
      expect(extractRootDomain('localhost')).toBe('');
      expect(extractRootDomain('localhost:3000')).toBe('');
      expect(extractRootDomain('workspace.localhost:3000')).toBe('');
      expect(extractRootDomain('127.0.0.1:8000')).toBe('');
      expect(extractRootDomain('192.168.1.10')).toBe('');
      expect(extractRootDomain('learnylabs.vercel.app')).toBe('');
      expect(extractRootDomain('preview-branch.vercel.app')).toBe('');
      expect(extractRootDomain('abc-123.ngrok-free.app')).toBe('');
    });

    it('extracts lvh.me for local development', () => {
      expect(extractRootDomain('lvh.me')).toBe('lvh.me');
      expect(extractRootDomain('workspace.lvh.me:3000')).toBe('lvh.me');
      expect(extractRootDomain('admin.lvh.me')).toBe('lvh.me');
    });

    it('extracts learny-labs.com for production domains', () => {
      expect(extractRootDomain('learny-labs.com')).toBe('learny-labs.com');
      expect(extractRootDomain('workspace.learny-labs.com')).toBe('learny-labs.com');
      expect(extractRootDomain('admin.learny-labs.com:443')).toBe('learny-labs.com');
    });

    it('extracts generic domains and two-level TLDs', () => {
      expect(extractRootDomain('workspace.domain.com')).toBe('domain.com');
      expect(extractRootDomain('app.sub.example.org')).toBe('example.org');
      expect(extractRootDomain('workspace.example.co.uk')).toBe('example.co.uk');
    });
  });

  describe('userTokenStorage with secure in-memory storage', () => {
    beforeEach(() => {
      localStorage.clear();
      document.cookie = '';
      userTokenStorage.remove();
    });

    it('stores access token in memory and never exposes secrets to localStorage', () => {
      userTokenStorage.set('access_123', 'refresh_456');

      // Access token is accessible in memory
      expect(userTokenStorage.get()).toBe('access_123');

      // Refresh token is strictly HttpOnly; JavaScript cannot read it
      expect(userTokenStorage.getRefreshToken()).toBeNull();

      // Secrets are NEVER written to localStorage
      expect(localStorage.getItem('learny_access_token')).toBeNull();
      expect(localStorage.getItem('learny_refresh_token')).toBeNull();
    });

    it('removes in-memory tokens and clears auth cookies on logout', () => {
      userTokenStorage.set('access_123', 'refresh_456');
      userTokenStorage.remove();

      expect(userTokenStorage.get()).toBeNull();
      expect(localStorage.getItem('learny_access_token')).toBeNull();
    });

    it('purges legacy localStorage tokens automatically on set or remove', () => {
      localStorage.setItem('learny_access_token', 'stale_access');
      localStorage.setItem('learny_refresh_token', 'stale_refresh');

      userTokenStorage.set('fresh_access');

      expect(localStorage.getItem('learny_access_token')).toBeNull();
      expect(localStorage.getItem('learny_refresh_token')).toBeNull();
      expect(userTokenStorage.get()).toBe('fresh_access');
    });
  });

  describe('adminTokenStorage with secure in-memory storage', () => {
    beforeEach(() => {
      localStorage.clear();
      document.cookie = '';
      adminTokenStorage.remove();
    });

    it('stores admin token in memory and never writes secrets to localStorage', () => {
      adminTokenStorage.set('admin_access_123', 'admin_refresh_456');

      expect(adminTokenStorage.get()).toBe('admin_access_123');
      expect(adminTokenStorage.getRefreshToken()).toBeNull();
      expect(localStorage.getItem('learny_admin_token')).toBeNull();
      expect(localStorage.getItem('learny_admin_refresh_token')).toBeNull();
    });
  });
});
