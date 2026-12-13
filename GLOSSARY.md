# VATSIM Scandinavia home

The public website of VATSIM Scandinavia: who we are, what's on, and who is controlling right now.

## Language

### Booking board

**Booking board**:
The "live and upcoming" view of Scandinavian ATC: today through six days ahead, in UTC days.
_Avoid_: Booking data, bookings list

**Position**:
A station Control Center knows about, identified by callsign and frequency; only Positions appear on the Booking board.
_Avoid_: Station, frequency callsign

**Booking**:
A controller's reservation of a Position for a time window, made in Control Center.
_Avoid_: Reservation, schedule

**Session**:
A controller currently connected to the VATSIM network.
_Avoid_: Connection, online controller, vatsim data

**Board entry**:
One row on the Booking board: either an Online entry or a Scheduled entry.
_Avoid_: Merged booking

**Online entry**:
A Session on a Position, carrying its Booking's details when the Booking's window contains the current moment.

**Scheduled entry**:
A Booking that has not ended and has no matching Session.

**Day**:
A UTC calendar day (00:00z–24:00z); the unit the Booking board groups Scheduled entries by.
_Avoid_: Local day, date
