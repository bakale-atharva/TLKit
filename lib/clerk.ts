/**
 * Clerk is optional. When keys are absent (for example in local clones or CI),
 * every tool works without an account and sign-in controls stay hidden.
 */
export const CLERK_ENABLED = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
