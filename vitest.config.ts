import { defineConfig } from "vitest/config";

// Plain Vite config: Astro's getViteConfig pulls in the Cloudflare adapter,
// which tests don't need. Modules under test here are framework-free.
export default defineConfig({
    test: {
        include: ["src/**/*.test.ts"],
        // A timezone east of UTC, so tests catch dates grouped by local day instead of UTC Day.
        env: { TZ: "Europe/Copenhagen" },
    },
});
