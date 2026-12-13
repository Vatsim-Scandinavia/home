import { describe, expect, it } from "vitest";
import realStaff from "../data/staff-positions.json";
import { staffRoster } from "./staff";

type RawPosition = Record<string, unknown>;

let nextCid = 1000;
function held(title: string, extra: RawPosition = {}): RawPosition {
    const cid = nextCid++;
    return {
        title,
        rank: "member",
        holder: { cid, name: `Person ${cid}`, country: "SE", availability: "AVL" },
        ...extra,
    };
}

const vaccDirector = held("vACC Director", { team: "director", rank: "director" });
const roster = (...positions: RawPosition[]) => staffRoster({ positions: [vaccDirector, ...positions] });

describe("staffRoster", () => {
    it("shows the vACC Director on their own, not on the Board", () => {
        const r = roster(held("Training Director", { board: true, rank: "director" }));
        expect(r.director.title).toBe("vACC Director");
        expect(r.board.map((p) => p.title)).toEqual(["Training Director"]);
    });

    it("does not depend on file order to find the vACC Director", () => {
        const fir = held("Director of Sweden FIR", { fir: "SE", board: true, rank: "director" });
        const r = staffRoster({ positions: [fir, vaccDirector] });
        expect(r.director.title).toBe("vACC Director");
    });

    it("orders the Board with vACC-wide directors first, then FIR directors in FIR order", () => {
        const r = roster(
            held("Director of Helsinki FIR", { fir: "FI", board: true, rank: "director" }),
            held("Director of Copenhagen FIR", { fir: "DK", board: true, rank: "director" }),
            held("Training Director", { board: true, rank: "director" }),
            held("Director of Polaris FIR", { fir: "NO", board: true, rank: "director" }),
            held("Tech Director", { team: "tech", board: true, rank: "director" }),
        );
        expect(r.board.map((p) => p.title)).toEqual([
            "Tech Director",
            "Training Director",
            "Director of Copenhagen FIR",
            "Director of Polaris FIR",
            "Director of Helsinki FIR",
        ]);
    });

    it("shows a Position only in its home section, apart from a Board seat", () => {
        const r = roster(
            held("Tech Director", { team: "tech", board: true, rank: "director" }),
            held("Director of Helsinki FIR", { fir: "FI", board: true, rank: "director" }),
            held("Event Coordinator Finland", { fir: "FI", team: "event" }),
            held("Training Lead Finland", { fir: "FI", rank: "lead" }),
        );
        expect(r.board.map((p) => p.title)).toEqual(["Tech Director", "Director of Helsinki FIR"]);
        expect(r.tech.map((p) => p.title)).toEqual(["Tech Director"]);
        expect(r.event.map((p) => p.title)).toEqual(["Event Coordinator Finland"]);
        expect(r.firs.map((g) => [g.fir.name, g.positions.map((p) => p.title)])).toEqual([
            ["Finland", ["Director of Helsinki FIR", "Training Lead Finland"]],
        ]);
    });

    it("gives each role its own email, so one person can be contacted per role", () => {
        const event = held("Event Coordinator Sweden", { fir: "SE", team: "event", email: "event@example.org" });
        const training = { ...held("Training Team Member Sweden", { fir: "SE", email: "training-sweden@example.org" }), holder: event.holder };
        const r = roster(event, training);
        expect(r.event.map((p) => p.email)).toEqual(["event@example.org"]);
        expect(r.firs[0].positions.map((p) => p.email)).toEqual(["training-sweden@example.org"]);
    });

    it("orders the Event team by rank, then FIR", () => {
        const r = roster(
            held("Event Coordinator Iceland", { fir: "IS", team: "event" }),
            held("Event Coordinator Denmark", { fir: "DK", team: "event" }),
            held("Event Lead", { team: "event", rank: "lead" }),
            held("Event Coordinator Norway", { fir: "NO", team: "event" }),
        );
        expect(r.event.map((p) => p.title)).toEqual([
            "Event Lead",
            "Event Coordinator Denmark",
            "Event Coordinator Norway",
            "Event Coordinator Iceland",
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
        const r = roster({ title: "Deputy Director of Reykjavík CTA", fir: "IS", rank: "deputy", holder: null });
        expect(r.firs[0].positions[0].holder).toBeNull();
    });

    describe("rejects data that breaks a rule", () => {
        it("no vACC Director", () => {
            expect(() => staffRoster({ positions: [held("Tech Director", { team: "tech" })] })).toThrow(/Exactly one/);
        });
        it("two vACC Directors", () => {
            expect(() => roster(held("Also vACC Director", { team: "director" }))).toThrow(/Exactly one/);
        });
        it("a Board seat on the vACC Director", () => {
            const director = { ...vaccDirector, board: true };
            expect(() => staffRoster({ positions: [director] })).toThrow(/apart from the Board/);
        });
        it("a Position shown nowhere", () => {
            expect(() => roster(held("Floating"))).toThrow(/not be shown anywhere/);
        });
        it("an unknown FIR", () => {
            expect(() => roster(held("Director of Faroe", { fir: "FO" }))).toThrow(/fir/);
        });
        it("an unknown team", () => {
            expect(() => roster(held("Trainer", { team: "training" }))).toThrow(/team/);
        });
        it("a leftover teams list", () => {
            expect(() => roster(held("Old", { fir: "DK", teams: ["event"] }))).toThrow(/teams/);
        });
        it("a leftover old field", () => {
            expect(() => roster(held("Old", { fir: "DK", section: ["denmark"] }))).toThrow(/section/);
        });
    });
});

describe("titleFor", () => {
    it("gives the highest-ranked title a Staff member holds", () => {
        const deputy = held("Deputy Director of Reykjavík CTA", { fir: "IS", rank: "deputy" });
        const director = { ...held("Director of Reykjavík CTA", { fir: "IS", board: true, rank: "director" }), holder: deputy.holder };
        expect(roster(deputy, director).titleFor((deputy.holder as { cid: number }).cid)).toBe("Director of Reykjavík CTA");
    });

    it("breaks rank ties by file order", () => {
        const first = held("Project & Community member", { fir: "DK" });
        const second = { ...held("Tech Team Member", { team: "tech" }), holder: first.holder };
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
