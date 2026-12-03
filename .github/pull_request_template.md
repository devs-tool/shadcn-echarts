## Summary

<!-- Briefly explain what changed and why. -->

## Related Issues

<!-- Link issues using `Closes #123` or `Refs #123` if applicable. -->

## Checklist

- [ ] Focused on a single concern
- [ ] `pnpm type-check`, `pnpm lint`, and `pnpm build` pass
- [ ] Relevant tests pass (`pnpm test:core`, `pnpm test:types`, `pnpm test:treeshake`, `pnpm test:registry`)
- [ ] If `src/` changed, regenerated and verified registry (`pnpm registry:generate && pnpm registry:build && pnpm registry:verify`)
- [ ] Added a changeset (`pnpm changeset`) if this affects the published package (skip for docs/CI-only PRs)
- [ ] Updated docs if public behavior or APIs changed
