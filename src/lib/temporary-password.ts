/**
 * The temporary password our team gave the admin, kept in memory only between
 * signing in with it and choosing their own (so they don't type it twice).
 * Gone on reload; the choose-password page then asks for it again.
 */
let temporaryPassword: string | null = null;

export function rememberTemporaryPassword(password: string | null) {
    temporaryPassword = password;
}

export function temporaryPasswordInMemory(): string | null {
    return temporaryPassword;
}
