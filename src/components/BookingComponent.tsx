import React from "react";
import moment from "moment";
import { ArrowUpRight } from "lucide-react";
import { formatAsZulu } from "../utils/BookingHelper";
import useBookingBoard from "@/hooks/useBookingBoard";
import { BOOKING_TYPES, type BoardEntry, type BoardSource, type BookingType } from "@/lib/bookingBoard";
import "./booking-board.css";

interface BookingComponentProps {
    selectedPrefixes?: string[];
    selectedPositions?: string[];
    selectedEventTypes?: string[];
    /** Rendered at the right of the board heading, e.g. the filter menu. */
    headerAction?: React.ReactNode;
}

const UNAVAILABLE_MESSAGES: Record<BoardSource, string> = {
    bookings: "Bookings could not be loaded from Control Center right now.",
    sessions: "Live controllers could not be loaded from VATSIM right now.",
};

const isBookingType = (type: string): type is BookingType => (BOOKING_TYPES as readonly string[]).includes(type);

export default function BookingComponent({ selectedPrefixes = [], selectedPositions = [], selectedEventTypes = [], headerAction }: BookingComponentProps) {
    const { board, isLoading } = useBookingBoard({
        prefixes: selectedPrefixes,
        positions: selectedPositions,
        types: selectedEventTypes.filter(isBookingType),
    });
    const row = (entry: BoardEntry, key: string) => {
        const online = entry.kind === "online";
        const has = (type: BookingType) => entry.types.includes(type);
        return (
            <tr key={key}>
                <th scope="row">{entry.callsign}</th>
                <td><div className="booking-status-list">
                    {online && (has("training") ?
                        <span className="booking-status-swap" tabIndex={0} role="img" aria-label="Online, training">
                            <span className="booking-badge booking-online" aria-hidden="true">Online</span>
                            <span className="booking-badge booking-training" aria-hidden="true">Training</span>
                        </span> : <span className="booking-badge booking-online">Online</span>)}
                    {!online && has("training") && <span className="booking-badge booking-training">Training</span>}
                    {has("event") && <span className="booking-badge booking-event">Event</span>}
                    {has("exam") && <span className="booking-badge booking-exam">Exam</span>}
                    {!online && !entry.types.length && <span className="booking-badge">Booked</span>}
                </div></td>
                <td>{online ? `Since ${formatAsZulu(entry.logonTime)}` : `${formatAsZulu(entry.start)}–${formatAsZulu(entry.end)}`}</td>
            </tr>
        );
    };

    return (
        <section className="booking-board" aria-labelledby="live-atc-title">
            <div className="booking-board-heading">
                <h2 id="live-atc-title">Live ATC &amp; Bookings</h2>
                {headerAction}
            </div>
            <div className="booking-table-scroll" tabIndex={0} role="region" aria-label="Live controllers and scheduled bookings" aria-busy={isLoading}>
                <table>
                    <tbody>
                        {isLoading || !board ? <tr><td colSpan={3} className="booking-message">Checking the Scandinavian skies…</td></tr> : <>
                            {board.unavailable.map(source => <tr key={`unavailable-${source}`}><td colSpan={3} className="booking-message">{UNAVAILABLE_MESSAGES[source]}</td></tr>)}
                            {board.online.length > 0 && <>
                                <tr className="booking-date"><th colSpan={3}>Online now</th></tr>
                                {board.online.map(entry => row(entry, `online-${entry.callsign}`))}
                            </>}
                            {board.days.map(({ day, entries }) => <React.Fragment key={day}>
                                <tr className="booking-date"><th colSpan={3}>{moment.utc(day).format('dddd D MMMM')}</th></tr>
                                {entries.map((entry, index) => row(entry, `${day}-${entry.callsign}-${index}`))}
                            </React.Fragment>)}
                            {board.empty && <tr><td colSpan={3} className="booking-message">
                                {board.empty === "filtered" ? 'No controllers or bookings match your filters.' : 'No controllers online or upcoming bookings. Check back soon or view all bookings below.'}
                            </td></tr>}
                        </>}
                    </tbody>
                </table>
            </div>
            <a className="booking-footer" href="https://cc.vatsim-scandinavia.org/booking" target="_blank" rel="noopener noreferrer">View all bookings <ArrowUpRight size={16} aria-hidden="true" /></a>
        </section>
    );
}
