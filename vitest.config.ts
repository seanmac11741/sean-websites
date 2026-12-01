import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Agent worktrees under .claude/ hold stale copies of tests/; never run them.
    exclude: [...configDefaults.exclude, '.claude/**'],
  },
});
