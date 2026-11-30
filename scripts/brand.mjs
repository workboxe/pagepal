// Copies the brand files into each app and generates the web theme from shared/theme.ts.
import { createRequire } from "node:module";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { brand } from "../shared/data.ts";
import { palette, radius } from "../shared/theme.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const at = (...parts) => join(root, ...parts);
const only = process.argv[2];
const web = only !== "--mobile";
const mobile = only !== "--web";

function loadSharp() {
  try {
    return createRequire(at("web", "package.json"))("sharp");
  } catch {
    return null;
  }
}

const sharp = loadSharp();
const render = (source, target, size, pad = 0, background = { r: 0, g: 0, b: 0, alpha: 0 }) =>
  sharp(at(source), { density: 1200 })
    .resize(size - pad * 2, size - pad * 2)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background })
    .png()
    .toFile(at(target));

if (web) {
  mkdirSync(at("web/public/brand"), { recursive: true });
  copyFileSync(at(brand.logo.sourceLight), at("web/public", brand.logo.webLight));
  copyFileSync(at(brand.logo.sourceDark), at("web/public", brand.logo.webDark));
  if (sharp) await render(brand.logo.sourceLight, join("web/public", brand.logo.webIcon), 512);

  const theme = (name, mode, scheme, flags) => `@plugin "daisyui/theme" {
  name: "${name}"; ${flags} color-scheme: ${scheme};
  --color-base-100: ${mode.surface};
  --color-base-200: ${mode.background};
  --color-base-300: ${mode.border};
  --color-base-content: ${mode.text};
  --color-primary: ${mode.primary};
  --color-primary-content: ${mode.onPrimary};
  --color-secondary: ${mode.text};
  --color-secondary-content: ${mode.surface};
  --color-accent: ${mode.accent};
  --color-accent-content: ${mode.onAccent};
  --color-neutral: ${mode.muted};
  --color-neutral-content: ${mode.text};
  --color-info: ${mode.info};
  --color-info-content: ${mode.surface};
  --color-success: ${mode.success};
  --color-success-content: ${mode.surface};
  --color-warning: ${mode.warning};
  --color-warning-content: ${mode.surface};
  --color-error: ${mode.danger};
  --color-error-content: ${mode.surface};
  --radius-selector: 999px;
  --radius-field: 999px;
  --radius-box: ${radius.card}px;
  --border: 1px;
  --depth: 0;
  --noise: 0;
}
`;
  mkdirSync(at("web/src/app"), { recursive: true });
  writeFileSync(
    at("web/src/app/theme.generated.css"),
    "/* Generated from shared/theme.ts. Do not edit. */\n" +
      theme("light", palette.light, "light", "default: true;") +
      theme("dark", palette.dark, "dark", "prefersdark: true;") +
      `:root { --muted-text: ${palette.light.textMuted}; --radius-inner: ${radius.inner}px; --radius-area: ${radius.area}px; }\n` +
      `@media (prefers-color-scheme: dark) { :root:not([data-theme]) { --muted-text: ${palette.dark.textMuted}; } }\n` +
      `[data-theme="dark"] { --muted-text: ${palette.dark.textMuted}; }\n`,
  );
}

if (mobile && sharp) {
  mkdirSync(at("mobile/assets/brand"), { recursive: true });
  await render(brand.logo.sourceLight, "mobile/assets/brand/logo-light.png", 512);
  await render(brand.logo.sourceDark, "mobile/assets/brand/logo-dark.png", 512);
  await render(brand.logo.sourceLight, "mobile/assets/brand/icon.png", 1024, 0, palette.light.primary);
  await render(brand.logo.sourceLight, "mobile/assets/brand/adaptive.png", 1024, 190);
  await render(brand.logo.sourceLight, "mobile/assets/brand/splash.png", 512, 40);
}
