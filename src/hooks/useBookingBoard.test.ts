import { describe, expect, it } from "vitest";
import { STALE_AFTER_FAILURES, nextSource, sourceData } from "./useBookingBoard";

describe("source freshness", () => {
    it("is unavailable until it has loaded", () => {
        expect(sourceData(nextSource(undefined, null))).toBeNull();
    });

    it("takes freshly loaded data", () => {
        expect(sourceData(nextSource(nextSource(undefined, [1]), [2]))).toEqual([2]);
    });

    it("keeps the last good data through a short outage", () => {
        let source = nextSource(undefined, [1]);
        for (let i = 0; i < STALE_AFTER_FAILURES - 1; i++) source = nextSource(source, null);

        expect(sourceData(source)).toEqual([1]);
    });

    it("becomes unavailable after repeated failed refreshes", () => {
        let source = nextSource(undefined, [1]);
        for (let i = 0; i < STALE_AFTER_FAILURES; i++) source = nextSource(source, null);

        expect(sourceData(source)).toBeNull();
    });

    it("recovers on the next successful refresh", () => {
        let source = nextSource(undefined, [1]);
        for (let i = 0; i < STALE_AFTER_FAILURES; i++) source = nextSource(source, null);

        expect(sourceData(nextSource(source, [2]))).toEqual([2]);
    });
});
