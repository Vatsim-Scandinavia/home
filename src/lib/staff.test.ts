import { describe, expect, it } from "vitest";
import realStaff from "../data/staff-positions.json";
import { staffRoster } from "./staff";

type RawPosition = Record<string, unknown>;

let nextCid = 1000;
function held(title: string, extra: RawPosition = {}): RawPosition {
    const cid = nextCid++;
    return {
        title,
        teams: [],
        rank: "member",
        holder: { cid, name: `Person ${cid}`, country: "SE", availability: "AVL" },
        ...extra,
    };
}

const vaccDirector = held("vACC Director", { teams: ["director"], rank: "director" });
const roster = (...positions: RawPosition[]) => staffRoster({ positions: [vaccDirector, ...positions] });

describe("staffRoster", () => {
    it("shows the vACC Director on their own, not on the Board", () => {
        const r = roster(held("Training Director", { teams: ["board"], rank: "director" }));
        expect(r.director.title).toBe("vACC Director");
        expect(r.board.map((p) => p.title)).toEqual(["Training Director"]);
    });

    it("does not depend on file order to find the vACC Director", () => {
        const fir = held("Director of Sweden FIR", { fir: "SE", teams: ["board"], rank: "director" });
        const r = staffRoster({ positions: [fir, vaccDirector] });
        expect(r.director.title).toBe("vACC Director");
    });

    it("orders the Board with vACC-wide directors first, then FIR directors in FIR order", () => {
        const r = roster(
            held("Director of Helsinki FIR", { fir: "FI", teams: ["board"], rank: "director" }),
            held("Director of Copenhagen FIR", { fir: "DK", teams: ["board"], rank: "director" }),
            held("Training Director", { teams: ["board"], rank: "director" }),
            held("Director of Polaris FIR", { fir: "NO", teams: ["board"], rank: "director" }),
            held("Tech Director", { teams: ["board", "tech"], rank: "director" }),
        );
        expect(r.board.map((p) => p.title)).toEqual([
            "Tech Director",
            "Training Director",
            "Director of Copenhagen FIR",
            "Director of Polaris FIR",
            "Director of Helsinki FIR",
        ]);
    });

    it("lists a Position in every Team it names, and only those", () => {
        const r = roster(
            held("Tech Director", { teams: ["board", "tech"], rank: "director" }),
            held("Event Coordinator Finland", { fir: "FI", teams: ["event"] }),
        );
        expect(r.tech.map((p) => p.title)).toEqual(["Tech Director"]);
        expect(r.board.map((p) => p.title)).toEqual(["Tech Director"]);
        expect(r.event.map((p) => p.title)).toEqual(["Event Coordinator Finland"]);
        expect(r.firs.map((g) => [g.fir.name, g.positions.map((p) => p.title)])).toEqual([
            ["Finland", ["Event Coordinator Finland"]],
        ]);
    });

    it("groups FIR teams in FIR order, sorted by rank then title, leaving empty FIRs out", () => {
        const r = roster(
            held("Training Member", { fir: "DK" }),
            held("Training Lead", { fir: "DK", rank: "lead" }),
            held("Community Lead", { fir: "IS", rank: "lead" }),
            held("Deputy Director of Copenhagen FIR", { fir: "DK", rank: "deputy" }),
            held("NavData Lead", { fir: "DK", rank: "lead" }),
        );
        expect(r.firs.map((g) => g.fir.code)).toEqual(["DK", "IS"]);
        expect(r.firs[0].positions.map((p) => p.title)).toEqual([
            "Deputy Director of Copenhagen FIR",
            "NavData Lead",
            "Training Lead",
            "Training Member",
        ]);
    });

    it("keeps vacant Positions on the page", () => {
        const r = roster({ title: "Event Coordinator Iceland", fir: "IS", teams: ["event"], rank: "member", holder: null });
        expect(r.event[0].holder).toBeNull();
        expect(r.firs[0].positions[0].title).toBe("Event Coordinator Iceland");
    });

    describe("rejects data that breaks a rule", () => {
        it("no vACC Director", () => {
            expect(() => staffRoster({ positions: [held("Tech Director", { teams: ["tech"] })] })).toThrow(/Exactly one/);
        });
        it("two vACC Directors", () => {
            expect(() => roster(held("Also vACC Director", { teams: ["director"] }))).toThrow(/Exactly one/);
        });
        it("a Position shown nowhere", () => {
            expect(() => roster(held("Floating"))).toThrow(/not be shown anywhere/);
        });
        it("an unknown FIR", () => {
            expect(() => roster(held("Director of Faroe", { fir: "FO" }))).toThrow(/fir/);
        });
        it("an unknown team", () => {
            expect(() => roster(held("Trainer", { teams: ["training"] }))).toThrow(/teams/);
        });
        it("a leftover old field", () => {
            expect(() => roster(held("Old", { fir: "DK", section: ["denmark"] }))).toThrow(/section/);
        });
    });
});

describe("titleFor", () => {
    it("gives the highest-ranked title a Staff member holds", () => {
        const deputy = held("Deputy Director of Reykjavík CTA", { fir: "IS", rank: "deputy" });
        const director = { ...held("Director of Reykjavík CTA", { fir: "IS", teams: ["board"], rank: "director" }), holder: deputy.holder };
        expect(roster(deputy, director).titleFor((deputy.holder as { cid: number }).cid)).toBe("Director of Reykjavík CTA");
    });

    it("breaks rank ties by file order", () => {
        const first = held("Project & Community member", { fir: "DK" });
        const second = { ...held("Tech Team Member", { teams: ["tech"] }), holder: first.holder };
        expect(roster(first, second).titleFor((first.holder as { cid: number }).cid)).toBe("Project & Community member");
    });

    it("is undefined for someone who holds no Position", () => {
        expect(roster().titleFor(1)).toBeUndefined();
    });
});

describe("the real staff data", () => {
    it("passes every rule", () => {
        expect(() => staffRoster(realStaff)).not.toThrow();
    });
});
