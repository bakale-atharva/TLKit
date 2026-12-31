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
    // In Datamatics, --input is the border colour; input fills use ground/popover.
    colorInput: "var(--background)",
    colorInputForeground: "var(--foreground)",
    colorDanger: "var(--destructive)",
    colorRing: "var(--ring)",
    colorModalBackdrop: "rgba(0, 0, 0, 0.6)",
    borderRadius: "2px",
    fontFamily: "var(--font-sans)",
    fontFamilyButtons: "var(--font-sans)",
  },
  elements: {
    rootBox: { boxShadow: "none" },
    cardBox: {
      boxShadow: "none",
      borderRadius: "0px",
      border: "1px solid var(--rule)",
    },
    card: {
      boxShadow: "none",
      borderRadius: "0px",
      backgroundColor: "var(--popover)",
    },
    footer: {
      background: "var(--popover)",
      borderTop: "1px solid var(--border)",
    },
    modalContent: {
      boxShadow: "none",
      borderRadius: "0px",
      border: "1px solid var(--rule)",
      backgroundColor: "var(--popover)",
    },
    modalBackdrop: {
      backgroundColor: "rgba(0, 0, 0, 0.6)",
      backdropFilter: "none",
    },
    popoverBox: {
      boxShadow: "none",
      borderRadius: "2px",
      border: "1px solid var(--rule)",
      backgroundColor: "var(--popover)",
    },
    userButtonPopoverCard: {
      boxShadow: "none",
      borderRadius: "0px",
      border: "1px solid var(--rule)",
      backgroundColor: "var(--popover)",
    },
    userButtonPopoverActionButton: "rounded-none hover:bg-tile",
    formFieldInput: {
      backgroundColor: "var(--background)",
      borderColor: "var(--input)",
      borderRadius: "2px",
      boxShadow: "none",
    },
    socialButtonsBlockButton: {
      borderColor: "var(--rule)",
      borderRadius: "2px",
      boxShadow: "none",
    },
    button: {
      boxShadow: "none",
      borderRadius: "2px",
    },
    formButtonPrimary: {
      boxShadow: "none",
      borderRadius: "2px",
      "&[data-variant]": {
        boxShadow: "none",
      },
    },
    avatarBox: "grayscale ring-1 ring-rule",
  },
};
