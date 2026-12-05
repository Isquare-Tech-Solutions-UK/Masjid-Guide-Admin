/**
 * "Keep me signed in". The refresh cookie always outlives the browser, so
 * when the admin unticks the box we remember it here and sign out on the
 * next visit that starts a new browser session.
 */
const KEEP_KEY = 'mg-keep-signed-in';
const SESSION_KEY = 'mg-browser-session';

export function setKeepSignedIn(keep: boolean) {
  try {
    localStorage.setItem(KEEP_KEY, keep ? 'true' : 'false');
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Storage blocked: the session simply stays, as before.
  }
}

/** True when the admin asked not to stay signed in and this is a new browser session. */
export function shouldEndSessionOnStart(): boolean {
  try {
    const endIt = localStorage.getItem(KEEP_KEY) === 'false' && !sessionStorage.getItem(SESSION_KEY);
    sessionStorage.setItem(SESSION_KEY, '1');
    return endIt;
  } catch {
    return false;
  }
}
