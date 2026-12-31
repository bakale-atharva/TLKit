import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const css = read("./globals.css");

/** Token values declared in one theme block, e.g. `:root` or `.dark`. */
function tokens(selector: string): Record<string, string> {
  const start = css.indexOf(`\n${selector} {`);
  assert.notEqual(start, -1, `${selector} block is missing`);
  const block = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map(([, name, value]) => [name, value]),
  );
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

test("globals.css is section 5 of the design direction, unchanged", () => {
  const section = read("../docs/design-direction.md").split("\n## 5. ")[1];
  const block = section.match(/```css\n([\s\S]*?)```/)?.[1];
  assert.equal(css, block);
});

for (const theme of [":root", ".dark"]) {
  test(`${theme} text and control colours meet WCAG AA`, () => {
    const t = tokens(theme);
    const text: [string, string][] = [
      [t.foreground, t.background],
      [t["muted-foreground"], t.background],
      [t["muted-foreground"], t.tile],
      [t["muted-foreground"], t.popover],
      [t.destructive, t.background],
    ];
    for (const [ink, ground] of text) {
      assert.ok(contrast(ink, ground) >= 4.5, `${ink} on ${ground} is below 4.5:1`);
    }
    assert.ok(contrast(t.input, t.background) >= 3, "control outline is below 3:1");
  });
}
