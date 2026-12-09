export { toNextJsHandler } from "better-auth/next-js";
export { hashPassword } from "better-auth/crypto";
export { auth, type LmsAuth } from "./auth";
export { can, type LmsActor, type LmsAction, type LmsResource } from "./permissions";
export {
  generateLearnerCode,
  generateUniqueLearnerCode,
  learnerPlaceholderEmail,
  generateTempPassword,
  generateParentInviteCode,
  hashInviteCode,
} from "./generators";
export { onboardUser, type OnboardUserInput, type SelfServiceRole } from "./onboarding";
export { checkLmsRateLimit, RateLimitExceededError } from "./rate-limit";
