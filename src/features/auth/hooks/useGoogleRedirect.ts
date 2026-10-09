import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { CredentialResponse } from '@react-oauth/google';
import { GOOGLE_CALLBACK_PATH, needsGoogleRedirect } from '../utils/google-sign-in';

const subscribe = () => () => {};
const getServerSnapshot = () => undefined;
const getSnapshot = () => needsGoogleRedirect(navigator)
  ? new URL(GOOGLE_CALLBACK_PATH, window.location.origin).href
  : undefined;

export function useGoogleRedirect(
  onCredential: (response: CredentialResponse) => Promise<void>,
  onError: () => void,
) {
  const loginUri = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const processed = useRef(false);
  useEffect(() => {
    if (processed.current) return;
    const url = new URL(window.location.href);
    const result = url.searchParams.get('google');
    if (!result) return;
    processed.current = true;
    url.searchParams.delete('google');
    window.history.replaceState({}, '', url.pathname + url.search);
    if (result !== 'complete') { onError(); return; }
    void fetch(GOOGLE_CALLBACK_PATH, { credentials: 'same-origin', cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('Google sign-in expired.');
        const data: CredentialResponse = await response.json();
        if (!data.credential) throw new Error('No Google credential received.');
        await onCredential(data);
      })
      .catch(onError);
  }, [onCredential, onError]);
  return loginUri;
}
