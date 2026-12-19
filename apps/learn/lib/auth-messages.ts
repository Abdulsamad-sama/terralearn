/** Friendly wording for errors that come back from Better Auth. */
export function authErrorMessage(error: { code?: string; status?: number; message?: string } | null | undefined): string {
  if (!error) return "Something went wrong. Please try again.";
  if (error.status === 429) return "Too many attempts. Please wait a minute and try again.";
  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "That email and password don't match. Check them and try again.";
    case "INVALID_USERNAME_OR_PASSWORD":
      return "That learner code and password don't match. Check them and try again.";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "An account with this email already exists. Log in instead.";
    case "PASSWORD_TOO_SHORT":
      return "Your password needs at least 8 characters.";
    case "INVALID_TOKEN":
      return "This reset link has expired or was already used. Ask for a new one.";
    default:
      return error.message || "Something went wrong. Please try again.";
  }
}
