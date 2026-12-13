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
const TEAMS = ["director", "board", "tech", "event"] as const;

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
        fir: z.enum(FIR_CODES).optional(),
        teams: z.array(z.enum(TEAMS)),
        rank: z.enum(RANKS),
        /** null when the Position is vacant. */
        holder: holderSchema.nullable(),
    })
    .refine((p) => p.fir || p.teams.length > 0, {
        message: "Position would not be shown anywhere: give it an fir, a team, or both",
    })
    .refine((p) => new Set(p.teams).size === p.teams.length, {
        message: "A team is listed twice",
        path: ["teams"],
    });

const staffSchema = z
    .strictObject({ positions: z.array(positionSchema) })
    .refine((s) => s.positions.filter((p) => p.teams.includes("director")).length === 1, {
        message: 'Exactly one Position must be in the "director" team (the vACC Director)',
        path: ["positions"],
    });

export type Position = z.infer<typeof positionSchema>;
export type Holder = NonNullable<Position["holder"]>;
export type Rank = Position["rank"];

export interface StaffRoster {
    director: Position;
    /** vACC-wide directors first, then FIR directors in FIR order. */
    board: Position[];
    /** FIR teams in FIR order; FIRs with no Positions are left out. */
    firs: { fir: Fir; positions: Position[] }[];
    event: Position[];
    tech: Position[];
    /** Title of the highest-ranked Position the Staff member holds; ties go to file order. */
    titleFor(cid: number): string | undefined;
}

const rankOrder = (p: Position) => RANKS.indexOf(p.rank);
const firOrder = (p: Position) => (p.fir ? FIR_CODES.indexOf(p.fir) : -1);

const byRankThenTitle = (a: Position, b: Position) =>
    rankOrder(a) - rankOrder(b) || a.title.localeCompare(b.title);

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
    const inTeam = (team: (typeof TEAMS)[number]) => positions.filter((p) => p.teams.includes(team));

    return {
        director: inTeam("director")[0],
        board: inTeam("board").sort(boardOrder),
        firs: FIRS.map((fir) => ({
            fir,
            positions: positions.filter((p) => p.fir === fir.code).sort(byRankThenTitle),
        })).filter((group) => group.positions.length > 0),
        event: inTeam("event").sort(byRankThenTitle),
        tech: inTeam("tech").sort(byRankThenTitle),
        titleFor(cid) {
            // Stable sort keeps file order among equal ranks.
            return positions
                .filter((p) => p.holder?.cid === cid)
                .sort((a, b) => rankOrder(a) - rankOrder(b))[0]?.title;
        },
    };
}
