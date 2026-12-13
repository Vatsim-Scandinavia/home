import { z } from "zod";

/** Page order of the FIRs. Reykjavík CTA counts as an FIR here. */
export const FIRS = [
    { code: "DK", name: "Denmark" },
    { code: "NO", name: "Norway" },
    { code: "SE", name: "Sweden" },
    { code: "FI", name: "Finland" },
    { code: "IS", name: "Iceland" },
] as const;

export type Fir = (typeof FIRS)[number];
export type FirCode = Fir["code"];

const FIR_CODES = FIRS.map((fir) => fir.code) as [FirCode, ...FirCode[]];
const RANKS = ["director", "deputy", "lead", "member"] as const;
/** vACC-wide sections a Position can live in. Without one, an fir puts it in that FIR team. */
const TEAMS = ["director", "tech", "event"] as const;

const holderSchema = z.strictObject({
    cid: z.number().int().positive(),
    name: z.string().trim().min(1),
    /** The holder's own flag, unrelated to the Position's FIR. */
    country: z.string().regex(/^[A-Z]{2}$/, "Use a two-letter flag code, e.g. SE"),
    avatar: z.string().startsWith("/").optional(),
    availability: z.enum(["AVL", "OOO", "DEP"]),
});

const positionSchema = z
    .strictObject({
        title: z.string().trim().min(1),
        email: z.email().optional(),
        /** The FIR the Position serves. Its home section unless it has a team. */
        fir: z.enum(FIR_CODES).optional(),
        /** A vACC-wide home section. Takes precedence over fir. */
        team: z.enum(TEAMS).optional(),
        /** A Board seat: the only way a Position is shown twice. */
        board: z.literal(true).optional(),
        rank: z.enum(RANKS),
        /** null when the Position is vacant. */
        holder: holderSchema.nullable(),
    })
    .refine((p) => p.fir || p.team || p.board, {
        message: "Position would not be shown anywhere: give it an fir, a team, or a board seat",
    })
    .refine((p) => !(p.team === "director" && p.board), {
        message: "The vACC Director is shown apart from the Board: remove board",
        path: ["board"],
    });

const staffSchema = z
    .strictObject({ positions: z.array(positionSchema) })
    .refine((s) => s.positions.filter((p) => p.team === "director").length === 1, {
        message: 'Exactly one Position must have team "director" (the vACC Director)',
        path: ["positions"],
    });

export type Position = z.infer<typeof positionSchema>;
export type Holder = NonNullable<Position["holder"]>;
export type Rank = Position["rank"];

export interface StaffRoster {
    director: Position;
    /** Board seats: vACC-wide directors first, then FIR directors in FIR order. */
    board: Position[];
    /** FIR teams in FIR order; FIRs with no Positions are left out. */
    firs: { fir: Fir; positions: Position[] }[];
    /** Sorted by rank, then FIR. */
    event: Position[];
    tech: Position[];
    /** Title of the highest-ranked Position the Staff member holds; ties go to file order. */
    titleFor(cid: number): string | undefined;
}

const rankOrder = (p: Position) => RANKS.indexOf(p.rank);
const firOrder = (p: Position) => (p.fir ? FIR_CODES.indexOf(p.fir) : -1);

const byRankThenTitle = (a: Position, b: Position) =>
    rankOrder(a) - rankOrder(b) || a.title.localeCompare(b.title);

const byRankThenFir = (a: Position, b: Position) =>
    rankOrder(a) - rankOrder(b) || firOrder(a) - firOrder(b) || a.title.localeCompare(b.title);

// FIR-less Positions have firOrder -1, so vACC-wide directors sort ahead of FIR directors.
const boardOrder = (a: Position, b: Position) => firOrder(a) - firOrder(b) || byRankThenTitle(a, b);

/**
 * Validate the staff data and arrange it for display.
 * Throws a readable error if the data breaks a rule, failing the build.
 */
export function staffRoster(raw: unknown): StaffRoster {
    const parsed = staffSchema.safeParse(raw);
    if (!parsed.success) {
        throw new Error(`Invalid staff data:\n${z.prettifyError(parsed.error)}`);
    }
    const { positions } = parsed.data;
    const inTeam = (team: (typeof TEAMS)[number]) => positions.filter((p) => p.team === team);

    return {
        director: inTeam("director")[0],
        board: positions.filter((p) => p.board).sort(boardOrder),
        firs: FIRS.map((fir) => ({
            fir,
            positions: positions.filter((p) => !p.team && p.fir === fir.code).sort(byRankThenTitle),
        })).filter((group) => group.positions.length > 0),
        event: inTeam("event").sort(byRankThenFir),
        tech: inTeam("tech").sort(byRankThenTitle),
        titleFor(cid) {
            // Stable sort keeps file order among equal ranks.
            return positions
                .filter((p) => p.holder?.cid === cid)
                .sort((a, b) => rankOrder(a) - rankOrder(b))[0]?.title;
        },
    };
}
