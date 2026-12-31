export type ToolModule = {
  /** The address: /tools/<slug>, matching the folder under app/tools. */
  slug: string;
  /** Three letters, shown in the key block beside the title. */
  code: string;
  name: string;
  description: string;
  status: "ready" | "in progress";
};

/** Every tool in TLKit. The sidebar, home page and command palette read this list. */
export const MODULES: readonly ToolModule[] = [
  {
    slug: "humanizer",
    code: "HUM",
    name: "Humanizer",
    description: "Edits stiff text to sound like you, keeps your facts and shows every change.",
    status: "in progress",
  },
];

export function moduleHref({ slug }: Pick<ToolModule, "slug">): string {
  return `/tools/${slug}`;
}

export function findModule(pathname: string): ToolModule | undefined {
  return MODULES.find((entry) => moduleHref(entry) === pathname);
}
