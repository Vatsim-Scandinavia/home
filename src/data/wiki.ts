/** Wiki pages the guide pages link into. Facts on the guide pages are taken from these; check them when the wiki changes. */
const WIKI = "https://wiki.vatsim-scandinavia.org";

export const wiki = {
    joining: `${WIKI}/books/getting-started-AVr/chapter/joining-vatsim-scandinavia`,
    trainingDocuments: `${WIKI}/books/training-documents`,
    trainingFaq: `${WIKI}/books/training-documents/page/faq`,
    studentPolicy: `${WIKI}/books/training-documents/page/training-policy-for-students`,
    trainingPrograms: `${WIKI}/books/training-documents/page/training-programs-and-documents`,
    transfer: `${WIKI}/books/training-documents/page/transfer`,
    visitingExternal: `${WIKI}/books/training-documents/page/visiting-external-controllers`,
    visitingHome: `${WIKI}/books/training-documents/page/visiting-home-controllers`,
    transition: `${WIKI}/books/training-documents/page/transition-real-life-atco-and-ivao`,
    softwareManuals: `${WIKI}/books/software-manuals`,
    pilotShelf: `${WIKI}/shelves/pilots`,
    constitution: `${WIKI}/books/constitution`,
} as const;

export const services = {
    controlCenter: "https://cc.vatsim-scandinavia.org/",
    events: "https://events.vatsim-scandinavia.org/",
    eventBooking: "https://booking.vatsim-scandinavia.org/",
    stands: "https://stands.vatsim-scandinavia.org/",
    efb: "https://vatsca.org/efb",
    discord: "https://discord.vatsim-scandinavia.org/",
    forum: "https://forum.vatsim-scandinavia.org/",
    vateud: "https://core.vateud.net/",
    vatsimGettingStarted: "https://vatsim.net/docs/basics/getting-started",
} as const;
