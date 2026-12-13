/**
 * Legacy URLs: paths from the vACC's previous websites that search engines,
 * AI assistants and old forum posts still link to.
 *
 * A Legacy URL whose content lives on somewhere is moved: it is permanently
 * redirected there, most often to one of our subdomains. One whose content was
 * removed on purpose (old news posts, awards, retired features) is gone, so
 * crawlers drop it sooner than they would for a plain 404.
 *
 * The lists were built from the Wayback Machine's archive of the old site.
 * Any path not listed here stays a plain 404. A real page always wins over
 * this list, because it is only consulted for paths no page matches.
 */

export type LegacyUrl = { status: "moved"; to: string } | { status: "gone" };

const WIKI = "https://wiki.vatsim-scandinavia.org";
const CC = "https://cc.vatsim-scandinavia.org";

const JOINING = `${WIKI}/books/getting-started-AVr/chapter/joining-vatsim-scandinavia`;
const VISITING_CONTROLLERS = `${WIKI}/books/training-documents/page/visiting-external-controllers`;
const VACC_DOCUMENTS = `${WIKI}/shelves/vacc-documents`;
const EVENTS = "https://events.vatsim-scandinavia.org/";

/** Moved, matched exactly (after normalising). */
const MOVED: Record<string, string> = {
    "/home": "/",
    "/information": "/",
    "/about/about-us": "/",
    "/information/about-us": "/",

    "/about/join": JOINING,
    "/information/about-us/join-us": JOINING,

    "/contact-us": "/about/contact/",
    "/information/about-us/contact-us": "/about/contact/",
    "/staff": "/about/staff/",

    "/about/data-protection-policy": `${WIKI}/books/privacy-policies`,
    "/information/data-protection-policy": `${WIKI}/books/privacy-policies`,
    "/about/constitution-and-regulations": VACC_DOCUMENTS,
    "/information/regulations": VACC_DOCUMENTS,
    "/about/graphical-profile": VACC_DOCUMENTS,

    "/information/team-speak-discord": "https://discord.vatsim-scandinavia.org/",
    "/information/voice-server": "https://discord.vatsim-scandinavia.org/",

    "/bookings": `${CC}/booking`,
    "/feedback": `${CC}/feedback`,
    "/information/member-roster": `${CC}/`,
    "/information/endorsement-overview": `${CC}/`,
};

/** Moved, matched by prefix: the section page and everything under it. */
const MOVED_SECTIONS: Record<string, string> = {
    "/welcome-to-vatsim-scandinavia": "/",
    "/information/donations": "/about/donations/",

    "/atc/visiting-controller": VISITING_CONTROLLERS,
    "/information/visiting-controller": VISITING_CONTROLLERS,
    "/atc": `${WIKI}/`,
    "/pilots": `${WIKI}/shelves/pilots`,
    "/training-department": `${WIKI}/books/training-documents`,

    "/events": EVENTS,
    "/calendar": EVENTS,
    "/cphlive": EVENTS,
    "/forums": "https://forum.vatsim-scandinavia.org/",
};

/** Gone, matched exactly: pages whose content no longer exists anywhere. */
const GONE = new Set([
    "/about/our-awards",
    "/information/our-awards",
    "/minutes-of-meetings",
    "/cookies",
    "/terms",
    "/bids",
    "/vote",
    "/leaderboard",
    "/online",
    "/notifications",

    // News posts and event pages from the old blog.
    "/cross-the-pond-2015-stockholm-arlanda-essa-is-on-the-list-for-arrival-airports",
    "/ctp-ekch",
    "/esks-salen-scandinavian-mountains",
    "/helsinki-realtime-event",
    "/mikkel-johnsen-new-director-copenhagen-fir",
    "/new-accsca6-director-of-finland-fir",
    "/new-chief-of-training-norway",
    "/new-director-of-denmark-fir-2",
    "/norway-live",
    "/norway-live-pilots",
    "/stockholm-arlanda-realtime-2014",
    "/vacant-board-position-director-of-finland-fir",
    "/vatsim-scandinavia-director-election-2015-2017",
    "/vatsim-scandinavia-starting-to-use-vatsim-sso-on-website-and-shortly-on-forum-we-are-also-moving-to-new-server",
]);

/** Gone, matched by prefix: features of the old blog and forum software. */
const GONE_SECTIONS = [
    "/home/page",
    "/front-page-test",
    "/author",
    "/feed",
    "/comments",
    "/rss",
    "/login",
    "/discover",
    "/whos-online",
    "/applications",
    "/uploads",
    "/custom",
];

/** Old links vary in case and trailing slashes; compare them in one form. */
function normalise(pathname: string): string {
    let path = pathname.toLowerCase();
    while (path.length > 1 && path.endsWith("/")) {
        path = path.slice(0, -1);
    }
    return path;
}

function isInSection(path: string, section: string): boolean {
    return path === section || path.startsWith(`${section}/`);
}

/** The longest section containing the path, so the most specific one wins. */
function closestSection(path: string, sections: string[]): string | undefined {
    return sections
        .filter((section) => isInSection(path, section))
        .sort((a, b) => b.length - a.length)[0];
}

/**
 * The old forum software also answered at /index.php with the real address in
 * the query string: either the path itself (/index.php?/forums/topic/…) or
 * named parts (/index.php?app=forums&…).
 */
function legacyIndexPhp(search: string): LegacyUrl {
    if (search.startsWith("?/")) {
        // The query is the old path; it may carry its own query after a "&".
        return legacyUrl(search.slice(1).split("&")[0]) ?? { status: "gone" };
    }
    const app = new URLSearchParams(search).get("app")?.toLowerCase();
    if (app === "forums") {
        return { status: "moved", to: MOVED_SECTIONS["/forums"] };
    }
    if (app === "calendar") {
        return { status: "moved", to: MOVED_SECTIONS["/calendar"] };
    }
    // Any other query reached the old software's internals, such as its AJAX calls.
    return search ? { status: "gone" } : { status: "moved", to: "/" };
}

/**
 * What became of a Legacy URL, or null when the path is not one we know.
 * An exact entry beats a section, and a moved section beats a gone one of
 * the same length. The query string matters only for /index.php.
 */
export function legacyUrl(pathname: string, search = ""): LegacyUrl | null {
    const path = normalise(pathname);

    if (path === "/index.php") {
        return legacyIndexPhp(search);
    }
    if (path in MOVED) {
        return { status: "moved", to: MOVED[path] };
    }
    if (GONE.has(path)) {
        return { status: "gone" };
    }

    const moved = closestSection(path, Object.keys(MOVED_SECTIONS));
    const gone = closestSection(path, GONE_SECTIONS);
    if (moved && (!gone || moved.length >= gone.length)) {
        return { status: "moved", to: MOVED_SECTIONS[moved] };
    }
    if (gone) {
        return { status: "gone" };
    }
    return null;
}
