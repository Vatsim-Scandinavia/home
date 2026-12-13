import { defineConfig } from "vitest/config";

// Plain Vite config: Astro's getViteConfig pulls in the Cloudflare adapter,
// which tests don't need. Modules under test here are framework-free.
export default defineConfig({
    test: {
        include: ["src/**/*.test.ts"],
    },
});
