import { describe, expect, it } from "vitest";
import { buildBookingBoard, type BoardInput, type Booking, type AtcPosition, type Session } from "./bookingBoard";

const positions: AtcPosition[] = [
    { callsign: "EKCH_TWR", frequency: "118.105" },
    { callsign: "EKCH_A_APP", frequency: "119.805" },
    { callsign: "ESSA_TWR", frequency: "118.505" },
    { callsign: "BIKF_TWR", frequency: "118.300" },
];

let nextId = 1;
const booking = (callsign: string, start: string, end: string, flags: Partial<Pick<Booking, "training" | "event" | "exam">> = {}): Booking => ({
    id: nextId++,
    callsign,
    time_start: start,
    time_end: end,
    training: 0,
    event: 0,
    exam: 0,
    ...flags,
});

const session = (callsign: string, frequency: string, logon_time: string): Session => ({ callsign, frequency, logon_time });

const NOW = new Date("2026-12-13T14:00:00Z");

const board = (input: Partial<BoardInput>) =>
    buildBookingBoard({
        bookings: [],
        sessions: [],
        positions,
        now: NOW,
        filters: { prefixes: [], positions: [], types: [] },
        ...input,
    });

describe("Sessions", () => {
    it("resolves a Session to an ATC position by frequency and ICAO prefix", () => {
        const result = board({ sessions: [session("EKCH_1_TWR", "118.105", "2026-12-13T13:00:00Z")] });

        expect(result.online).toEqual([
            { kind: "online", callsign: "EKCH_TWR", logonTime: "2026-12-13T13:00:00Z", types: [] },
        ]);
    });

    it("drops Sessions that do not resolve to an ATC position", () => {
        const result = board({
            sessions: [
                session("EGLL_TWR", "118.105", "2026-12-13T13:00:00Z"), // right frequency, wrong ICAO
                session("EKCH_TWR", "199.998", "2026-12-13T13:00:00Z"), // observer frequency
            ],
        });

        expect(result.online).toEqual([]);
    });

    it("shows one Online entry per ATC position, keeping the earliest logon", () => {
        const result = board({
            sessions: [
                session("EKCH_1_TWR", "118.105", "2026-12-13T13:30:00Z"),
                session("EKCH_TWR", "118.105", "2026-12-13T12:00:00Z"),
            ],
        });

        expect(result.online.map(e => e.logonTime)).toEqual(["2026-12-13T12:00:00Z"]);
    });

    it("orders Online entries by logon time", () => {
        const result = board({
            sessions: [
                session("ESSA_TWR", "118.505", "2026-12-13T13:00:00Z"),
                session("EKCH_TWR", "118.105", "2026-12-13T11:00:00Z"),
            ],
        });

        expect(result.online.map(e => e.callsign)).toEqual(["EKCH_TWR", "ESSA_TWR"]);
    });
});

describe("matching Sessions to Bookings", () => {
    it("merges a Session into the Booking whose window contains now", () => {
        const result = board({
            bookings: [booking("EKCH_TWR", "2026-12-13 13:00:00", "2026-12-13 15:00:00", { training: 1 })],
            sessions: [session("EKCH_TWR", "118.105", "2026-12-13T12:55:00Z")],
        });

        expect(result.online).toEqual([
            {
                kind: "online",
                callsign: "EKCH_TWR",
                logonTime: "2026-12-13T12:55:00Z",
                types: ["training"],
            },
        ]);
        expect(result.days).toEqual([]);
    });

    it("does not merge a Session into a Booking that has not started yet", () => {
        const result = board({
            bookings: [booking("EKCH_TWR", "2026-12-13 14:05:00", "2026-12-13 16:00:00")],
            sessions: [session("EKCH_TWR", "118.105", "2026-12-13T13:55:00Z")],
        });

        expect(result.online).toHaveLength(1);
        expect(result.online[0].types).toEqual([]);
        expect(result.days[0].entries.map(e => e.callsign)).toEqual(["EKCH_TWR"]);
    });

    it("still shows an online controller whose ATC position is booked later today", () => {
        const result = board({
            bookings: [booking("EKCH_TWR", "2026-12-13 18:00:00", "2026-12-13 20:00:00")],
            sessions: [session("EKCH_TWR", "118.105", "2026-12-13T13:00:00Z")],
        });

        expect(result.online.map(e => e.callsign)).toEqual(["EKCH_TWR"]);
        expect(result.days[0].entries).toEqual([
            {
                kind: "scheduled",
                callsign: "EKCH_TWR",
                start: "2026-12-13T18:00:00.000Z",
                end: "2026-12-13T20:00:00.000Z",
                types: [],
            },
        ]);
    });
});

describe("Days", () => {
    it("runs in a timezone where local and UTC days differ", () => {
        // Pinned in vitest.config.ts, so the UTC Day tests below fail if grouping uses local time.
        expect(new Date("2026-12-13T23:30:00Z").getDate()).toBe(14);
    });

    it("groups Scheduled entries by UTC Day", () => {
        const result = board({
            bookings: [
                booking("EKCH_TWR", "2026-12-13 23:30:00", "2026-12-14 01:00:00"),
                booking("ESSA_TWR", "2026-12-14 00:30:00", "2026-12-14 02:00:00"),
            ],
        });

        expect(result.days.map(d => [d.day, d.entries.map(e => e.callsign)])).toEqual([
            ["2026-12-13", ["EKCH_TWR"]],
            ["2026-12-14", ["ESSA_TWR"]],
        ]);
    });

    it("covers today through six Days ahead", () => {
        const result = board({
            now: new Date("2026-12-13T23:59:00Z"),
            bookings: [
                booking("EKCH_TWR", "2026-12-12 22:00:00", "2026-12-14 00:30:00"), // started yesterday, still running: shown today
                booking("EKCH_TWR", "2026-12-19 23:00:00", "2026-12-20 01:00:00"), // last Day
                booking("EKCH_TWR", "2026-12-20 00:00:00", "2026-12-20 02:00:00"), // beyond
            ],
        });

        expect(result.days.map(d => d.day)).toEqual(["2026-12-13", "2026-12-19"]);
    });

    it("drops Bookings that have ended", () => {
        const result = board({
            bookings: [
                booking("EKCH_TWR", "2026-12-13 10:00:00", "2026-12-13 12:00:00"),
                booking("ESSA_TWR", "2026-12-13 13:00:00", "2026-12-13 15:00:00"),
            ],
        });

        expect(result.days.flatMap(d => d.entries.map(e => e.callsign))).toEqual(["ESSA_TWR"]);
    });

    it("orders a Day's Scheduled entries by start time", () => {
        const result = board({
            bookings: [
                booking("ESSA_TWR", "2026-12-13 18:00:00", "2026-12-13 20:00:00"),
                booking("EKCH_TWR", "2026-12-13 16:00:00", "2026-12-13 20:00:00"),
            ],
        });

        expect(result.days[0].entries.map(e => e.callsign)).toEqual(["EKCH_TWR", "ESSA_TWR"]);
    });

    it("carries a Booking's types", () => {
        const result = board({
            bookings: [booking("EKCH_TWR", "2026-12-13 18:00:00", "2026-12-13 20:00:00", { event: 1, exam: 1 })],
        });

        expect(result.days[0].entries[0].types).toEqual(["event", "exam"]);
    });
});

describe("filters", () => {
    const bookings = [
        booking("EKCH_TWR", "2026-12-13 18:00:00", "2026-12-13 20:00:00", { event: 1 }),
        booking("ESSA_TWR", "2026-12-13 18:00:00", "2026-12-13 20:00:00"),
        booking("BIKF_TWR", "2026-12-13 18:00:00", "2026-12-13 20:00:00", { training: 1 }),
    ];
    const sessions = [session("EKCH_A_APP", "119.805", "2026-12-13T13:00:00Z")];
    const callsigns = (result: ReturnType<typeof board>) => [
        ...result.online.map(e => e.callsign),
        ...result.days.flatMap(d => d.entries.map(e => e.callsign)),
    ];

    it("filters by ICAO prefix", () => {
        const result = board({ bookings, sessions, filters: { prefixes: ["EK"], positions: [], types: [] } });
        expect(callsigns(result)).toEqual(["EKCH_A_APP", "EKCH_TWR"]);
    });

    it("filters by position type", () => {
        const result = board({ bookings, sessions, filters: { prefixes: [], positions: ["APP"], types: [] } });
        expect(callsigns(result)).toEqual(["EKCH_A_APP"]);
    });

    it("filters by booking type", () => {
        const result = board({ bookings, sessions, filters: { prefixes: [], positions: [], types: ["training", "event"] } });
        expect(callsigns(result)).toEqual(["EKCH_TWR", "BIKF_TWR"]);
    });

    it("combines filter groups with AND", () => {
        const result = board({ bookings, sessions, filters: { prefixes: ["EK", "BI"], positions: ["TWR"], types: ["training"] } });
        expect(callsigns(result)).toEqual(["BIKF_TWR"]);
    });
});

describe("malformed data", () => {
    it("skips entries without a callsign or frequency", () => {
        const result = board({
            positions: [...positions, { frequency: "118.105" } as AtcPosition],
            bookings: [{ ...booking("X", "2026-12-13 18:00:00", "2026-12-13 20:00:00"), callsign: undefined as unknown as string }],
            sessions: [
                { frequency: "118.105", logon_time: "2026-12-13T13:00:00Z" } as Session,
                { callsign: "ESSA_TWR", logon_time: "2026-12-13T13:00:00Z" } as Session,
                session("EKCH_TWR", "118.105", "2026-12-13T13:00:00Z"),
            ],
        });

        expect(result.online.map(e => e.callsign)).toEqual(["EKCH_TWR"]);
        expect(result.days).toEqual([]);
    });

    it("skips Bookings with a missing or unparseable time", () => {
        const result = board({
            bookings: [
                booking("EKCH_TWR", "not a time", "2026-12-13 20:00:00"),
                booking("EKCH_TWR", null as unknown as string, "2026-12-13 20:00:00"),
                booking("EKCH_TWR", "2026-12-13 18:00:00", undefined as unknown as string),
                booking("ESSA_TWR", "2026-12-13 18:00:00", "2026-12-13 20:00:00"),
            ],
        });

        expect(result.days.flatMap(d => d.entries.map(e => e.callsign))).toEqual(["ESSA_TWR"]);
    });

    it("skips Sessions with a missing or unparseable logon time", () => {
        const result = board({
            sessions: [
                session("EKCH_TWR", "118.105", "garbage"),
                session("ESSA_TWR", "118.505", null as unknown as string),
            ],
        });

        expect(result.online).toEqual([]);
    });
});

describe("empty and unavailable", () => {
    it("says the board is empty when nothing is online or booked", () => {
        expect(board({}).empty).toBe("none");
    });

    it("says the board is empty because of filters when filters hide everything", () => {
        const result = board({
            bookings: [booking("ESSA_TWR", "2026-12-13 18:00:00", "2026-12-13 20:00:00")],
            filters: { prefixes: ["EK"], positions: [], types: [] },
        });
        expect(result.empty).toBe("filtered");
    });

    it("is not empty when there are entries", () => {
        const result = board({ bookings: [booking("ESSA_TWR", "2026-12-13 18:00:00", "2026-12-13 20:00:00")] });
        expect(result.empty).toBeNull();
    });

    it("shows Online entries when Bookings are unavailable", () => {
        const result = board({ bookings: null, sessions: [session("EKCH_TWR", "118.105", "2026-12-13T13:00:00Z")] });

        expect(result.unavailable).toEqual(["bookings"]);
        expect(result.online.map(e => e.callsign)).toEqual(["EKCH_TWR"]);
    });

    it("shows Scheduled entries when Sessions are unavailable", () => {
        const result = board({ sessions: null, bookings: [booking("ESSA_TWR", "2026-12-13 18:00:00", "2026-12-13 20:00:00")] });

        expect(result.unavailable).toEqual(["sessions"]);
        expect(result.days).toHaveLength(1);
    });

    it("treats unavailable ATC positions as unavailable Sessions", () => {
        const result = board({ positions: null, sessions: [session("EKCH_TWR", "118.105", "2026-12-13T13:00:00Z")] });

        expect(result.unavailable).toEqual(["sessions"]);
        expect(result.online).toEqual([]);
    });

    it("does not call the board empty when a source is unavailable", () => {
        expect(board({ bookings: null, sessions: null }).empty).toBeNull();
    });
});
