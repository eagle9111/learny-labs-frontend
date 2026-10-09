# iOS browser compatibility

Google sign-in uses redirect mode on iPhone, iPod, and iPad (including iPad's desktop browser identification). Desktop and Android retain the existing popup flow.

## Google OAuth configuration required before deploying

In Google Cloud Console → Google Auth Platform → Clients → the existing Web application OAuth client, add this Authorized redirect URI:

- `https://workspace.learny-labs.com/api/auth/google/callback`

For local development, also add:

- `http://localhost:3000/api/auth/google/callback`

For preview deployments, add the exact `/api/auth/google/callback` URL on that preview's login origin. Redirect URIs must match exactly. Keep the corresponding login origins in Authorized JavaScript origins. The main production domain already redirects login to the workspace domain.

Google POSTs the ID token and its double-submit CSRF token to the callback. The callback validates the CSRF cookie/body pair and places the credential in a 60-second, path-scoped HttpOnly cookie. The login page reads it through a same-origin, uncached endpoint that clears the cookie, then exchanges it using the existing backend login service and HttpOnly session cookies. Credentials never appear in URLs or persistent JavaScript storage. Backend Google signature/audience validation and account restrictions remain in force.

## Audio behavior

The Deepgram VAD AudioContext is primed before awaiting microphone permission and reused afterwards. Microphone permission and audio activation failures display a reconnect instruction rather than a high-demand warning. Foreground return and user gestures attempt to resume interrupted contexts; a disconnected microphone stops the recording state so the microphone button can reconnect it.

TTS retains recovery gestures throughout the session. Queued audio is flushed only after the context resumes successfully. Resume promises time out after three seconds so Safari's autoplay policy cannot leave the UI waiting indefinitely. Audio and microphone capture are intended for foreground use; background playback is not guaranteed.

## Real-device verification

Test the deployed HTTPS app in current iPhone and iPad Safari:

1. Google login with and without an existing Google session; repeat logout/login.
2. First microphone permission, denied permission, and permission granted on retry.
3. Multiple spoken turns, TTS playback, mute/unmute, and typed questions.
4. Switch apps, lock/unlock, take a call, and return; reconnect the microphone if prompted.
5. Bluetooth headphones connected/disconnected during a lesson.
6. Generate a quiz, select answers, submit, and reload the result.

These changes are covered by automated callback and simulated audio tests. Hardware audio routing, iOS interruptions, and Google account login still require actual-device verification. Google does not support sign-in inside embedded webviews; open the app in Safari when using an in-app browser.
