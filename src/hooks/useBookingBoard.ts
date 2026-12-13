import { useEffect, useRef, useState } from "react";
import { buildBookingBoard, type BoardFilters, type Booking, type BookingBoard, type AtcPosition, type Session } from "../lib/bookingBoard";

const REFRESH_INTERVAL = 60000;
/** Well under REFRESH_INTERVAL, so a hung request fails before the next refresh starts. */
const FETCH_TIMEOUT = 15000;

const BOOKINGS_URL = "https://cc.vatsim-scandinavia.org/api/bookings";
const POSITIONS_URL = "https://cc.vatsim-scandinavia.org/api/positions";
const VATSIM_URL = "https://data.vatsim.net/v3/vatsim-data.json";

/** Consecutive failed refreshes after which a source's last good data is too old to show. */
export const STALE_AFTER_FAILURES = 3;

/** A source's last good data, and how many refreshes in a row have failed since. */
export interface SourceState<T> {
    data: T[] | null;
    failures: number;
}

/** Fold one fetch result (null: failed) into a source's state. */
export function nextSource<T>(previous: SourceState<T> | undefined, fetched: T[] | null): SourceState<T> {
    if (fetched) return { data: fetched, failures: 0 };
    return { data: previous?.data ?? null, failures: (previous?.failures ?? 0) + 1 };
}

/** The data to build the board from: null once the source has never loaded or has gone stale. */
export function sourceData<T>(source: SourceState<T>): T[] | null {
    return source.failures >= STALE_AFTER_FAILURES ? null : source.data;
}

interface Sources {
    bookings: SourceState<Booking>;
    sessions: SourceState<Session>;
    positions: AtcPosition[] | null;
}

async function fetchList<T>(url: string, pick: (json: any) => unknown): Promise<T[] | null> {
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT) });
        if (!response.ok) {
            console.warn(`Booking board: ${url} responded ${response.status}`);
            return null;
        }
        const list = pick(await response.json());
        if (!Array.isArray(list)) {
            console.warn(`Booking board: ${url} did not return a list`);
            return null;
        }
        return list as T[];
    } catch (error) {
        console.warn(`Booking board: ${url} failed`, error);
        return null;
    }
}

const fetchBookings = () => fetchList<Booking>(BOOKINGS_URL, json => json.data);
const fetchPositions = () => fetchList<AtcPosition>(POSITIONS_URL, json => json.data);
const fetchSessions = () => fetchList<Session>(VATSIM_URL, json => json.controllers);

/**
 * Load the Booking board's sources and build the board.
 * ATC positions load once; Bookings and Sessions refresh every minute. A failed refresh keeps
 * the last good data, until STALE_AFTER_FAILURES refreshes in a row have failed.
 */
export default function useBookingBoard(filters: BoardFilters): { board: BookingBoard | undefined; isLoading: boolean } {
    const [sources, setSources] = useState<Sources | undefined>(undefined);
    const positionsLoaded = useRef(false);

    useEffect(() => {
        let isMounted = true;

        const refresh = async () => {
            const [bookings, sessions, positions] = await Promise.all([
                fetchBookings(),
                fetchSessions(),
                // ATC positions rarely change: load them once, retrying on later refreshes until they have.
                positionsLoaded.current ? Promise.resolve(null) : fetchPositions(),
            ]);
            if (!isMounted) return;
            // An empty list is no use for resolving Sessions: keep retrying until ATC positions arrive.
            if (positions?.length) positionsLoaded.current = true;
            setSources(previous => ({
                bookings: nextSource(previous?.bookings, bookings),
                sessions: nextSource(previous?.sessions, sessions),
                positions: positions?.length ? positions : previous?.positions ?? null,
            }));
        };

        refresh();
        const interval = setInterval(refresh, REFRESH_INTERVAL);

        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, []);

    const board = sources && buildBookingBoard({
        bookings: sourceData(sources.bookings),
        sessions: sourceData(sources.sessions),
        positions: sources.positions,
        now: new Date(),
        filters,
    });
    return { board, isLoading: !sources };
}
