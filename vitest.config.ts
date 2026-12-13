import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        include: ["src/**/*.test.ts"],
        // A timezone east of UTC, so tests catch dates grouped by local day instead of UTC Day.
        env: { TZ: "Europe/Copenhagen" },
    },
});
