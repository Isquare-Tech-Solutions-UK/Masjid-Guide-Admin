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

const SIGNED_IN_KEY = 'mg-signed-in-at';

/** Remembers when this browser signed in, for "Signed in on this computer since …". */
export function rememberSignIn() {
  try {
    localStorage.setItem(SIGNED_IN_KEY, new Date().toISOString());
  } catch {
    // Storage blocked: My account just leaves the date out.
  }
}

/** When this browser signed in, if it was remembered. */
export function signedInAt(): Date | null {
  try {
    const value = localStorage.getItem(SIGNED_IN_KEY);
    const date = value ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime()) ? date : null;
  } catch {
    return null;
  }
}
