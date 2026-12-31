"use client";

import { ThemeProvider } from "next-themes";

/** Dark first; the visitor can pick light or follow their system. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      {children}
    </ThemeProvider>
  );
}
