<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/header/dots.svg?title=Contributing&subtitle=shadcn-echarts+open+source+guide&font=geist&align=center&border=true&mode=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://shieldcn.dev/header/dots.svg?title=Contributing&subtitle=shadcn-echarts+open+source+guide&font=geist&align=center&border=true&mode=light" />
    <img alt="Contributing to shadcn-echarts" src="https://shieldcn.dev/header/dots.svg?title=Contributing&subtitle=shadcn-echarts+open+source+guide&font=geist&align=center&border=true&mode=dark" width="100%" />
  </picture>
</p>

<p align="center">
  <a href="https://github.com/devs-tool/shadcn-echarts/issues">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/github/open-issues/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://shieldcn.dev/github/open-issues/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=light" />
      <img alt="Open issues" src="https://shieldcn.dev/github/open-issues/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
    </picture>
  </a>
  <a href="https://github.com/devs-tool/shadcn-echarts/actions/workflows/ci.yml">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/github/ci/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://shieldcn.dev/github/ci/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=light" />
      <img alt="CI status" src="https://shieldcn.dev/github/ci/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
    </picture>
  </a>
  <a href="./LICENSE">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/github/license/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://shieldcn.dev/github/license/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=light" />
      <img alt="MIT License" src="https://shieldcn.dev/github/license/devs-tool/shadcn-echarts.svg?variant=outline&font=geist&mode=dark" />
    </picture>
  </a>
</p>

Thanks for contributing to **shadcn-echarts**! This repository is intentionally focused: clean, typed, tree-shakeable Apache ECharts components for React and shadcn/ui, distributed both as a copy-and-own shadcn registry and as an npm package.

## Ways to Contribute

- **Report bugs** with a minimal reproduction via [GitHub Issues](https://github.com/devs-tool/shadcn-echarts/issues/new/choose).
- **Propose features or API changes** in an issue before opening a large PR so we align on direction early.
- **Fix bugs, improve docs, or add tests** via focused pull requests.

## Prerequisites

- **Node.js:** `22.18+` or `24.11+` (Node 24 LTS recommended, matching CI)
- **pnpm:** `10+`
- **Git**

## Fork & Branch Workflow

1. **Fork** [`devs-tool/shadcn-echarts`](https://github.com/devs-tool/shadcn-echarts) on GitHub.
2. **Clone your fork** and configure `upstream`:

```bash
git clone https://github.com/<your-username>/shadcn-echarts.git
cd shadcn-echarts
git remote add upstream https://github.com/devs-tool/shadcn-echarts.git
pnpm install
```

3. **Create a focused branch** from an up-to-date `main` (keep each PR scoped to one concern):

```bash
git fetch upstream
git checkout -b fix/your-change upstream/main
```

## Architecture & Source of Truth

- **`src/` is the single source of truth** for all chart components, core wrappers, themes, presets, hooks, and SSR utilities.
- **`registry/default/` and `registry.json` are generated from `src/`** via `pnpm registry:generate`. Do **not** hand-edit generated files under `registry/default/` without updating `src/` (or `scripts/generate-registry-items.mjs`) and regenerating.
- **Keep modules side-effect-free:** Register ECharts series/components lazily inside render/init helpers rather than at module top level so tree-shaking and `"sideEffects": false` stay valid.
- **Registry mental model:** Registry items must remain copy-and-own with **zero** dependency on `@devstool/shadcn-echarts`.

## Verification Checklist (Matches CI)

Run these checks before opening a PR:

```bash
# 1. Type-check, lint, and build library
pnpm type-check
pnpm lint
pnpm build

# 2. Run automated test suites
pnpm test:core
pnpm test:types
pnpm test:treeshake

# 3. If you touched src/ or registry scripts, regenerate & verify registry
pnpm registry:generate
pnpm registry:build
pnpm registry:verify
pnpm test:registry

# 4. Verify workspace apps and parity checks
pnpm -C apps/www lint
pnpm -C apps/www build
pnpm -C demo build
SKIP_VISUAL=1 pnpm verify
```

## Changesets

If your PR changes the published `@devstool/shadcn-echarts` package (`src/`, `registry/`, `package.json` exports, or runtime dependencies), add a changeset:

```bash
pnpm changeset
```

Docs-only, CI-only, or internal test PRs do **not** need a changeset.

## Pull Request Guidelines

- Keep PRs small, focused, and easy to review.
- Use clear conventional commit / PR titles (`feat(chart): ...`, `fix(types): ...`, `docs: ...`).
- Link related issues (`Closes #123`) in the PR description.
- Add or update tests for bug fixes and new behavior.
- Include light and dark mode screenshots for visual changes.

## License

By contributing, you agree that your contributions will be licensed under the repository's [MIT License](./LICENSE).
