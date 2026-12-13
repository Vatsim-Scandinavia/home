import { describe, expect, it } from "vitest";
import { legacyUrl } from "./legacyUrls";

const WIKI = "https://wiki.vatsim-scandinavia.org";
const moved = (to: string) => ({ status: "moved", to });
const gone = { status: "gone" };

describe("legacyUrl", () => {
    it("moves the old join page to the wiki's joining chapter", () => {
        expect(legacyUrl("/about/join/")).toEqual(
            moved(`${WIKI}/books/getting-started-AVr/chapter/joining-vatsim-scandinavia`),
        );
    });

    it("matches old links whatever their case or trailing slashes", () => {
        const join = moved(`${WIKI}/books/getting-started-AVr/chapter/joining-vatsim-scandinavia`);
        expect(legacyUrl("/about/join")).toEqual(join);
        expect(legacyUrl("/About/Join//")).toEqual(join);
        expect(legacyUrl("/ABOUT/OUR-AWARDS/")).toEqual(gone);
    });

    it("covers everything under an old section", () => {
        expect(legacyUrl("/pilots")).toEqual(moved(`${WIKI}/shelves/pilots`));
        expect(legacyUrl("/pilots/airports-charts/airport/ekch")).toEqual(moved(`${WIKI}/shelves/pilots`));
        expect(legacyUrl("/events/2024/3/3/")).toEqual(moved("https://events.vatsim-scandinavia.org/"));
        expect(legacyUrl("/forums/topic/4277-donations-report/")).toEqual(
            moved("https://forum.vatsim-scandinavia.org/"),
        );
        expect(legacyUrl("/whos-online/feed")).toEqual(gone);
    });

    it("prefers the most specific section", () => {
        expect(legacyUrl("/atc/visiting-controller/")).toEqual(
            moved(`${WIKI}/books/training-documents/page/visiting-external-controllers`),
        );
        expect(legacyUrl("/atc/local-procedures/denmark")).toEqual(moved(`${WIKI}/`));
    });

    it("does not treat a longer word as part of a section", () => {
        expect(legacyUrl("/eventsarchive")).toBeNull();
        expect(legacyUrl("/feeds")).toBeNull();
    });

    it("moves old pages that still exist here to their current address with its trailing slash", () => {
        expect(legacyUrl("/contact-us")).toEqual(moved("/about/contact/"));
        expect(legacyUrl("/information/donations/feed")).toEqual(moved("/about/donations/"));
        expect(legacyUrl("/staff/")).toEqual(moved("/about/staff/"));
    });

    it("keeps an exact entry ahead of a section that contains it", () => {
        // /home is moved, while the old blog's pages under /home/page are gone.
        expect(legacyUrl("/home")).toEqual(moved("/"));
        expect(legacyUrl("/home/page/2")).toEqual(gone);
    });

    it("marks content removed on purpose as gone", () => {
        expect(legacyUrl("/about/our-awards")).toEqual(gone);
        expect(legacyUrl("/new-chief-of-training-norway")).toEqual(gone);
        expect(legacyUrl("/uploads/monthly_2019_10/logo.png")).toEqual(gone);
    });

    it("reads the old address from the query string of /index.php", () => {
        const forum = moved("https://forum.vatsim-scandinavia.org/");
        expect(legacyUrl("/index.php", "?/forums/topic/4277-donations-report/")).toEqual(forum);
        expect(legacyUrl("/index.php", "?/forums/topic/4277-x/&do=findComment")).toEqual(forum);
        expect(legacyUrl("/index.php", "?app=forums&module=forums&id=4277")).toEqual(forum);
        expect(legacyUrl("/index.php", "?/calendar/1-community-calendar/")).toEqual(
            moved("https://events.vatsim-scandinavia.org/"),
        );
    });

    it("sends a bare /index.php home, and marks the old software's other queries gone", () => {
        expect(legacyUrl("/index.php")).toEqual(moved("/"));
        expect(legacyUrl("/index.php", "?app=core&module=system&controller=ajax")).toEqual(gone);
        expect(legacyUrl("/index.php", "?/profile/123-someone/")).toEqual(gone);
    });

    it("ignores the query string on every other path", () => {
        expect(legacyUrl("/about/join", "?/forums/topic/1")).toEqual(legacyUrl("/about/join"));
    });

    it("leaves the current pages alone", () => {
        for (const path of ["/", "/about/contact", "/about/contact/", "/about/donations/", "/about/staff/"]) {
            expect(legacyUrl(path)).toBeNull();
        }
    });

    it("knows nothing about paths that never existed", () => {
        expect(legacyUrl("/some/unknown/page")).toBeNull();
        expect(legacyUrl("/manifest.webmanifest")).toBeNull();
    });
});
