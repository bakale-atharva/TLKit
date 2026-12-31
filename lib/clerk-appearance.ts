import { shadcn } from "@clerk/ui/themes";

export const CLERK_APPEARANCE = {
  theme: shadcn,
  variables: {
    colorPrimary: "var(--primary)",
    colorPrimaryForeground: "var(--primary-foreground)",
    colorBackground: "var(--popover)",
    colorForeground: "var(--foreground)",
    colorMuted: "var(--muted)",
    colorMutedForeground: "var(--muted-foreground)",
    colorBorder: "var(--rule)",
    colorInput: "var(--input)",
    colorInputForeground: "var(--foreground)",
    colorDanger: "var(--destructive)",
    colorRing: "var(--ring)",
    colorModalBackdrop: "rgba(0, 0, 0, 0.6)",
    borderRadius: "2px",
    fontFamily: "var(--font-sans)",
    fontFamilyButtons: "var(--font-sans)",
  },
  elements: {
    card: "shadow-none border border-rule rounded-none bg-popover",
    cardBox: "shadow-none rounded-none",
    modalContent: "shadow-none border border-rule rounded-none bg-popover",
    modalBackdrop: "bg-black/60 backdrop-blur-none",
    popoverBox: "shadow-none border border-rule rounded-sm bg-popover",
    userButtonPopoverCard: "shadow-none border border-rule rounded-none bg-popover",
    userButtonPopoverActionButton: "rounded-none hover:bg-tile",
    button: "shadow-none rounded-sm",
    formButtonPrimary: {
      "&[data-variant]": {
        boxShadow: "none",
      },
    },
    avatarBox: "grayscale ring-1 ring-rule",
  },
};
