import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "next-themes";
import { CLERK_ENABLED } from "@/lib/clerk";
import { CLERK_APPEARANCE } from "@/lib/clerk-appearance";

/** Dark first; Clerk wraps the tree only when its public key is configured. */
export function Providers({ children }: { children: React.ReactNode }) {
  const tree = (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      {children}
    </ThemeProvider>
  );

  if (!CLERK_ENABLED) return tree;

  return (
    <ClerkProvider appearance={CLERK_APPEARANCE} signInUrl="/sign-in" signUpUrl="/sign-up">
      {tree}
    </ClerkProvider>
  );
}
