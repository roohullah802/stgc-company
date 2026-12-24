// Clerk protects the dashboard as soon as one of its keys is set. If the setup is incomplete the dashboard stays locked.
const missing = () =>
  [
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
    !process.env.CLERK_SECRET_KEY && "CLERK_SECRET_KEY",
  ].filter((name): name is string => Boolean(name))

export const missingKeys = missing()
export const clerkMode = missingKeys.length < 2
export const clerkReady = missingKeys.length === 0

/** Only these people may open the dashboard, even if someone else manages to create an account. */
export const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(/[\s,;]+/)
  .map((email) => email.toLowerCase())
  .filter(Boolean)
