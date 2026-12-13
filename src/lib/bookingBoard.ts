/**
 * The Booking board: live and upcoming Scandinavian ATC, built from
 * Control Center Bookings and ATC positions and VATSIM Sessions.
 * Vocabulary: see GLOSSARY.md.
 */

/** A Control Center booking, as the bookings API returns it (times are UTC without a zone). */
export interface Booking {
    id: number;
    callsign: string;
    time_start: string;
    time_end: string;
    training: number;
    event: number;
    exam: number;
}

/** A controller connected to VATSIM, as the VATSIM data feed returns it. */
export interface Session {
    callsign: string;
    frequency: string;
    logon_time: string;
}

/** An ATC position: a controller station Control Center knows about. */
export interface AtcPosition {
    callsign: string;
    frequency: string;
}

export const BOOKING_TYPES = ["training", "event", "exam"] as const;
export type BookingType = (typeof BOOKING_TYPES)[number];

export interface BoardFilters {
    /** ICAO prefixes, e.g. "EK". */
    prefixes: string[];
    /** ATC position types, e.g. "TWR". */
    positions: string[];
    types: BookingType[];
}

export interface OnlineEntry {
    kind: "online";
    callsign: string;
    logonTime: string;
    /** From the Booking the Session matched, if any. */
    types: BookingType[];
}

export interface ScheduledEntry {
    kind: "scheduled";
    callsign: string;
    start: string;
    end: string;
    types: BookingType[];
}

export type BoardEntry = OnlineEntry | ScheduledEntry;

export interface BoardDay {
    /** UTC date, YYYY-MM-DD. */
    day: string;
    entries: ScheduledEntry[];
}

export type BoardSource = "bookings" | "sessions";

export interface BoardInput {
    /** null: the source could not be loaded. */
    bookings: Booking[] | null;
    sessions: Session[] | null;
    positions: AtcPosition[] | null;
    now: Date;
    filters: BoardFilters;
}

export interface BookingBoard {
    online: OnlineEntry[];
    days: BoardDay[];
    unavailable: BoardSource[];
    /** Why the board has no entries, or null when it has some or a source is unavailable. */
    empty: "filtered" | "none" | null;
}

const DAYS_AHEAD = 6;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Parse a timestamp as UTC; Control Center's "YYYY-MM-DD HH:mm:ss" carries no zone but is UTC.
 * Anything missing or unparseable becomes an invalid Date, so callers can skip it.
 */
function parseUtc(timestamp: unknown): Date {
    if (typeof timestamp !== "string") return new Date(NaN);
    const hasZone = /(Z|[+-]\d\d:?\d\d)$/i.test(timestamp);
    return new Date(hasZone ? timestamp : `${timestamp.replace(" ", "T")}Z`);
}

const isValid = (date: Date) => !Number.isNaN(date.getTime());

const hasText = (value: unknown): value is string => typeof value === "string" && value.length > 0;

const dayOf = (date: Date) => date.toISOString().slice(0, 10);

const typesOf = (booking: Booking): BookingType[] => BOOKING_TYPES.filter(type => booking[type] === 1);

function resolveAtcPosition(session: Session, positions: AtcPosition[]): AtcPosition | undefined {
    const icao = session.callsign.slice(0, 4);
    return positions.find(p => p.frequency === session.frequency && p.callsign.slice(0, 4) === icao);
}

function matchesFilters(entry: BoardEntry, { prefixes, positions, types }: BoardFilters): boolean {
    const callsign = entry.callsign.toUpperCase();
    return (!prefixes.length || prefixes.some(prefix => callsign.startsWith(prefix)))
        && (!positions.length || positions.some(position => callsign.includes(`_${position}`)))
        && (!types.length || types.some(type => entry.types.includes(type)));
}

export function buildBookingBoard({ bookings, sessions, positions, now, filters }: BoardInput): BookingBoard {
    const unavailable: BoardSource[] = [];
    if (bookings === null) unavailable.push("bookings");
    if (sessions === null || positions === null) unavailable.push("sessions");

    const knownPositions = (positions ?? []).filter(p => hasText(p.callsign) && hasText(p.frequency));
    const live = (bookings ?? [])
        .filter(booking => hasText(booking.callsign))
        .map(booking => ({ booking, start: parseUtc(booking.time_start), end: parseUtc(booking.time_end) }))
        .filter(({ start, end }) => isValid(start) && isValid(end) && end > now);

    // One Online entry per ATC position: the earliest Session on it.
    const online: OnlineEntry[] = [];
    const matched = new Set<Booking>();
    const earliestFirst = (positions ? sessions ?? [] : [])
        .filter(session => hasText(session.callsign) && hasText(session.frequency))
        .map(session => ({ session, logon: parseUtc(session.logon_time) }))
        .filter(({ logon }) => isValid(logon))
        .sort((a, b) => a.logon.getTime() - b.logon.getTime());
    for (const { session } of earliestFirst) {
        const position = resolveAtcPosition(session, knownPositions);
        if (!position || online.some(e => e.callsign === position.callsign)) continue;

        const current = live.find(({ booking, start, end }) =>
            booking.callsign === position.callsign && start <= now && now < end);
        if (current) matched.add(current.booking);

        online.push({
            kind: "online",
            callsign: position.callsign,
            logonTime: session.logon_time,
            types: current ? typesOf(current.booking) : [],
        });
    }

    // Scheduled entries by UTC Day, today through DAYS_AHEAD; a Booking still running from an earlier Day shows today.
    const today = dayOf(now);
    const lastDay = dayOf(new Date(now.getTime() + DAYS_AHEAD * DAY_MS));
    const byDay = new Map<string, ScheduledEntry[]>();
    for (const { booking, start, end } of [...live].sort((a, b) => a.start.getTime() - b.start.getTime())) {
        if (matched.has(booking)) continue;
        const day = dayOf(start) < today ? today : dayOf(start);
        if (day > lastDay) continue;

        const entry: ScheduledEntry = {
            kind: "scheduled",
            callsign: booking.callsign,
            start: start.toISOString(),
            end: end.toISOString(),
            types: typesOf(booking),
        };
        if (!matchesFilters(entry, filters)) continue;
        byDay.set(day, [...(byDay.get(day) ?? []), entry]);
    }

    const days = [...byDay.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([day, entries]) => ({ day, entries }));
    const visibleOnline = online.filter(entry => matchesFilters(entry, filters));

    const isFiltered = filters.prefixes.length + filters.positions.length + filters.types.length > 0;
    const empty = unavailable.length || visibleOnline.length || days.length ? null : isFiltered ? "filtered" : "none";

    return { online: visibleOnline, days, unavailable, empty };
}
