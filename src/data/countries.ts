/**
 * The five countries of VATSIM Scandinavia, one landing page each at /<slug>/.
 * Every fact here comes from the country's book on the wiki (linked as `wikiBook`).
 */
const WIKI = "https://wiki.vatsim-scandinavia.org/books";

export type Airport = { icao: string; name: string; href: string; note?: string };

export type Country = {
    slug: string;
    name: string;
    /** The FIR (or control area) the country's controllers staff. */
    fir: string;
    /** Meta description for the page; keep it under about 160 characters. */
    description: string;
    /** Opening paragraphs. */
    intro: string[];
    airports: Airport[];
    /** Further pilot guides on the wiki for this country. */
    guides: { title: string; href: string }[];
    wikiBook: string;
    /** Country-specific training programme, when the wiki has a public page for it. */
    training?: string;
};

export const countries: Country[] = [
    {
        slug: "denmark",
        name: "Denmark",
        fir: "Copenhagen FIR",
        description:
            "Fly and control in Denmark on VATSIM: Copenhagen FIR, airport briefings for EKCH Kastrup, Billund and Aalborg, and how to start ATC training.",
        intro: [
            "Denmark is covered by the Copenhagen FIR, one of the five FIRs of VATSIM Scandinavia. Copenhagen Kastrup (EKCH) is the busiest airport and operates CDM around the clock, so departing pilots should expect a target off-block time (TOBT).",
            "Our Danish controllers publish briefings for nine airports, from Kastrup and Billund to the AFIS fields at Odense and Sønderborg, plus advice on reading the frequency, pushback and the Copenhagen ACC sectors.",
        ],
        airports: [
            { icao: "EKCH", name: "Copenhagen Kastrup", href: `${WIKI}/danish-airports-charts/page/ekch-copenhagenkastrup`, note: "CDM 24/7" },
            { icao: "EKBI", name: "Billund", href: `${WIKI}/danish-airports-charts/page/ekbi-billund-airport`, note: "Second largest in Denmark" },
            { icao: "EKYT", name: "Aalborg", href: `${WIKI}/danish-airports-charts/page/ekyt-aalborg` },
            { icao: "EKAH", name: "Aarhus", href: `${WIKI}/danish-airports-charts/page/ekah-aarhus` },
            { icao: "EKRN", name: "Rønne (Bornholm)", href: `${WIKI}/danish-airports-charts/page/ekrn-ronne` },
            { icao: "EKRK", name: "Roskilde", href: `${WIKI}/danish-airports-charts/page/ekrk-roskilde` },
            { icao: "EKKA", name: "Karup", href: `${WIKI}/danish-airports-charts/page/ekka-karup` },
            { icao: "EKOD", name: "Odense", href: `${WIKI}/danish-airports-charts/page/ekod-odense`, note: "AFIS" },
            { icao: "EKSB", name: "Sønderborg", href: `${WIKI}/danish-airports-charts/page/eksb-sonderborg`, note: "AFIS" },
        ],
        guides: [
            { title: "General recommendations for pilots", href: `${WIKI}/danish-airports-charts/page/general-recommendations` },
            { title: "Copenhagen ACC sectors", href: `${WIKI}/danish-airports-charts/page/copenhagen-acc-sectors` },
            { title: "Do's and don'ts", href: `${WIKI}/danish-airports-charts/page/dos-and-donts` },
        ],
        wikiBook: `${WIKI}/danish-airports-charts`,
        training: `${WIKI}/training-department/chapter/syllabus-for-trainings`,
    },
    {
        slug: "norway",
        name: "Norway",
        fir: "Polaris FIR",
        description:
            "Fly and control in Norway on VATSIM: Polaris FIR, briefings for Oslo Gardermoen, Bergen, Trondheim, Stavanger and Tromsø, and how to start ATC training.",
        intro: [
            "Norway is covered by the Polaris FIR, one of the five FIRs of VATSIM Scandinavia. Oslo Gardermoen (ENGM) is the main airport, and Oslo to Trondheim is the country's busiest domestic route.",
            "Our Norwegian controllers publish briefings for seven airports, general recommendations for flying in Polaris FIR, an offshore helicopter guide for the North Sea, and a list of airport sceneries.",
        ],
        airports: [
            { icao: "ENGM", name: "Oslo Gardermoen", href: `${WIKI}/norwegian-airports-charts/page/engm-oslo-lufthavn` },
            { icao: "ENBR", name: "Bergen Flesland", href: `${WIKI}/norwegian-airports-charts/page/enbr-bergen-flesland` },
            { icao: "ENVA", name: "Trondheim Værnes", href: `${WIKI}/norwegian-airports-charts/page/enva-trondheim-vaernes` },
            { icao: "ENZV", name: "Stavanger Sola", href: `${WIKI}/norwegian-airports-charts/page/enzv-stavangersola` },
            { icao: "ENTC", name: "Tromsø Langnes", href: `${WIKI}/norwegian-airports-charts/page/entc-tromso-langnes` },
            { icao: "ENTO", name: "Sandefjord Torp", href: `${WIKI}/norwegian-airports-charts/page/ento-torp-sandefjord` },
            { icao: "ENCN", name: "Kristiansand Kjevik", href: `${WIKI}/norwegian-airports-charts/page/encn-kristiansand-kjevik` },
        ],
        guides: [
            { title: "General recommendations for Polaris FIR", href: `${WIKI}/norwegian-airports-charts/page/general-recommendations` },
            { title: "Norway offshore guide", href: `${WIKI}/norwegian-airports-charts/page/norway-offshore-guide` },
            { title: "Airport sceneries", href: `${WIKI}/norwegian-airports-charts/page/airport-sceneries` },
        ],
        wikiBook: `${WIKI}/norwegian-airports-charts`,
    },
    {
        slug: "sweden",
        name: "Sweden",
        fir: "Sweden FIR",
        description:
            "Fly and control in Sweden on VATSIM: Sweden FIR, briefings for Stockholm Arlanda, Göteborg Landvetter, Luleå and Kiruna, and how to start ATC training.",
        intro: [
            "Sweden is covered by the Sweden FIR. Stockholm Arlanda (ESSA) is the largest and busiest airport in the country, with three runways, followed by Göteborg Landvetter (ESGG).",
            "Our Swedish controllers publish briefings for five airports, from Arlanda in the south to Kiruna, Sweden's northernmost airport, and the military fields at Luleå Kallax and Vidsel. There are also Swedish-language introductions to VFR flying and AFIS.",
        ],
        airports: [
            { icao: "ESSA", name: "Stockholm Arlanda", href: `${WIKI}/swedish-airports-charts/page/essa-stockholmarlanda`, note: "Largest in Sweden" },
            { icao: "ESGG", name: "Göteborg Landvetter", href: `${WIKI}/swedish-airports-charts/page/esgg-goteborglandvetter` },
            { icao: "ESPA", name: "Luleå Kallax", href: `${WIKI}/swedish-airports-charts/page/espa-luleakallax`, note: "Joint civil and military" },
            { icao: "ESNQ", name: "Kiruna", href: `${WIKI}/swedish-airports-charts/page/esnq-kiruna` },
            { icao: "ESPE", name: "Vidsel", href: `${WIKI}/swedish-airports-charts/page/espe-vidsel`, note: "Military" },
        ],
        guides: [
            { title: "Airport sceneries", href: `${WIKI}/swedish-airports-charts/page/airport-sceneries` },
            { title: "Introduktion till VFR och GA (Swedish)", href: `${WIKI}/swedish-airports-charts/page/introduktion-till-vfr-och-ga` },
            { title: "Introduktion till AFIS (Swedish)", href: `${WIKI}/swedish-airports-charts/page/introduktion-till-afis` },
        ],
        wikiBook: `${WIKI}/swedish-airports-charts`,
    },
    {
        slug: "finland",
        name: "Finland",
        fir: "Helsinki FIR",
        description:
            "Fly and control in Finland on VATSIM: Helsinki FIR, the EFHK pilot briefing, Lapland airports, VFR in Finland, and how to start ATC training.",
        intro: [
            "Finland is covered by the Helsinki FIR. Helsinki Airport (EFHK) is by far the busiest airport in the country and the main hub for Finnair. Its pilot briefing covers ground movement, A380 handling, VFR traffic and de-icing.",
            "Beyond Helsinki, our Finnish controllers publish briefings for eight regional airports, including Rovaniemi, Kittilä and Ivalo in Lapland, plus guidance on VFR flying and the aerodromes with AFIS service.",
        ],
        airports: [
            { icao: "EFHK", name: "Helsinki", href: `${WIKI}/finnish-airports-charts/page/efhk-pilot-briefing`, note: "Busiest in Finland" },
            { icao: "EFOU", name: "Oulu", href: `${WIKI}/finnish-airports-charts/page/efou-oulu` },
            { icao: "EFRO", name: "Rovaniemi", href: `${WIKI}/finnish-airports-charts/page/efro-rovaniemi` },
            { icao: "EFTU", name: "Turku", href: `${WIKI}/finnish-airports-charts/page/eftu-turku` },
            { icao: "EFTP", name: "Tampere-Pirkkala", href: `${WIKI}/finnish-airports-charts/page/eftp-tampere-pirkkala` },
            { icao: "EFKT", name: "Kittilä", href: `${WIKI}/finnish-airports-charts/page/efkt-kittila` },
            { icao: "EFIV", name: "Ivalo", href: `${WIKI}/finnish-airports-charts/page/efiv-ivalo` },
            { icao: "EFKU", name: "Kuopio", href: `${WIKI}/finnish-airports-charts/page/efku-kuopio` },
            { icao: "EFJY", name: "Jyväskylä", href: `${WIKI}/finnish-airports-charts/page/efjy-jyvaskyla` },
        ],
        guides: [
            { title: "EFHK ground movement and A380", href: `${WIKI}/finnish-airports-charts/page/ground-movement-a380` },
            { title: "EFHK de-icing procedures", href: `${WIKI}/finnish-airports-charts/page/de-icing-procedures` },
            { title: "Aerodromes with AFIS", href: `${WIKI}/finnish-airports-charts/page/aerodromes-with-afis` },
        ],
        wikiBook: `${WIKI}/finnish-airports-charts`,
    },
    {
        slug: "iceland",
        name: "Iceland",
        fir: "Reykjavik CTA (BIRD)",
        description:
            "Fly and control over Iceland, Greenland and the Faroe Islands on VATSIM: the Reykjavik control area, Iceland Radio, Keflavík, and how to start ATC training.",
        intro: [
            "Our Icelandic controllers staff the Reykjavik Control Area (BIRD CTA): over 5.4 million square kilometres of airspace between North America and Europe, reaching the North Pole. Under it lie three territories: Iceland, Greenland and the Faroe Islands.",
            "Most of the area is oceanic, but all of it has radar or ADS-B coverage, so pilots get a normal surveillance service and do not need to send position reports. The most commonly staffed position is BIRD_S1_CTR, while the North sector is handled by Iceland Radio, a unique VATSIM position that also issues IFR clearances at uncontrolled Greenlandic airports.",
        ],
        airports: [
            { icao: "BIKF", name: "Keflavík International", href: `${WIKI}/icelandic-airports-charts/page/bikf-keflavik-international-airport`, note: "Iceland's main gateway" },
            { icao: "BIRK", name: "Reykjavík", href: `${WIKI}/icelandic-airports-charts/page/birk-reykjavik-airport`, note: "Domestic hub" },
            { icao: "BIAR", name: "Akureyri", href: `${WIKI}/icelandic-airports-charts/page/biar-akureyri-airport` },
            { icao: "EKVG", name: "Vágar (Faroe Islands)", href: `${WIKI}/icelandic-airports-charts/page/ekvg-vagar-airport` },
        ],
        guides: [
            { title: "General briefing for the BIRD CTA", href: `${WIKI}/icelandic-airports-charts/page/general-briefing-xPK` },
            { title: "Pilot guide: VDGS and CDM", href: `${WIKI}/icelandic-airports-charts/page/pilot-guide-vdgs-cdm` },
            { title: "A quick guide to Mach numbers", href: `${WIKI}/icelandic-airports-charts/page/a-quick-guide-to-mach-numbers` },
        ],
        wikiBook: `${WIKI}/icelandic-airports-charts`,
        training: `${WIKI}/useful-resources/chapter/iceland-training-programe`,
    },
];
