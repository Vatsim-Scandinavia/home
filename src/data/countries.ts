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
    /** One-line byline under the page heading. */
    summary: string;
    /** Short facts about the airspace, one sentence each. */
    facts: string[];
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
            "Fly and control in Denmark on VATSIM. Airport briefings for Copenhagen Kastrup, Billund and Aalborg. Learn how to start ATC training.",
        summary: "Fly and control in the Copenhagen FIR. Our controllers provide ATC in all of Denmark.",
        facts: [
            "Copenhagen Kastrup (EKCH) is the busiest airport in Denmark.",
            "EKCH uses CDM 24 hours a day. Before you depart, expect a target off-block time (TOBT).",
            "Odense (EKOD) and Sønderborg (EKSB) have AFIS. AFIS does not give clearances.",
            "Our wiki has briefings for nine Danish airports.",
        ],
        airports: [
            { icao: "EKCH", name: "Copenhagen Kastrup", href: `${WIKI}/danish-airports-charts/page/ekch-copenhagenkastrup`, note: "CDM 24/7" },
            { icao: "EKBI", name: "Billund", href: `${WIKI}/danish-airports-charts/page/ekbi-billund-airport`, note: "Second largest" },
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
            "Fly and control in Norway on VATSIM. Airport briefings for Oslo, Bergen, Trondheim, Stavanger and Tromsø. Learn how to start ATC training.",
        summary: "Fly and control in the Polaris FIR. Our controllers provide ATC in all of Norway.",
        facts: [
            "Oslo Gardermoen (ENGM) is the main airport in Norway.",
            "Oslo to Trondheim is the busiest domestic route in Norway.",
            "There is much offshore helicopter traffic in the North Sea. Our wiki has an offshore guide for it.",
            "Our wiki has briefings for seven Norwegian airports.",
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
            "Fly and control in Sweden on VATSIM. Airport briefings for Stockholm Arlanda, Göteborg, Luleå and Kiruna. Learn how to start ATC training.",
        summary: "Fly and control in the Sweden FIR. Our controllers provide ATC in all of Sweden.",
        facts: [
            "Stockholm Arlanda (ESSA) is the largest and busiest airport in Sweden. It has three runways.",
            "Göteborg Landvetter (ESGG) is the second busiest airport in Sweden.",
            "Kiruna (ESNQ) is the northernmost airport in Sweden.",
            "Luleå Kallax (ESPA) is a civil and military airport. Vidsel (ESPE) is a military airport.",
            "Our wiki has briefings for five Swedish airports.",
        ],
        airports: [
            { icao: "ESSA", name: "Stockholm Arlanda", href: `${WIKI}/swedish-airports-charts/page/essa-stockholmarlanda`, note: "Largest" },
            { icao: "ESGG", name: "Göteborg Landvetter", href: `${WIKI}/swedish-airports-charts/page/esgg-goteborglandvetter` },
            { icao: "ESPA", name: "Luleå Kallax", href: `${WIKI}/swedish-airports-charts/page/espa-luleakallax`, note: "Civil and military" },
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
            "Fly and control in Finland on VATSIM. The Helsinki pilot briefing, airports in Lapland and VFR in Finland. Learn how to start ATC training.",
        summary: "Fly and control in the Helsinki FIR. Our controllers provide ATC in all of Finland.",
        facts: [
            "Helsinki Airport (EFHK) is the busiest airport in Finland. It is the main hub for Finnair.",
            "The EFHK briefing tells you about ground movement, the A380, VFR traffic and de-icing.",
            "Rovaniemi, Kittilä and Ivalo are in Lapland, in the north of Finland.",
            "Our wiki has briefings for nine Finnish airports.",
        ],
        airports: [
            { icao: "EFHK", name: "Helsinki", href: `${WIKI}/finnish-airports-charts/page/efhk-pilot-briefing`, note: "Busiest" },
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
            "Fly and control over Iceland, Greenland and the Faroe Islands on VATSIM. The Reykjavik control area, Keflavík and ATC training.",
        summary: "Fly and control in the Reykjavik control area, over Iceland, Greenland and the Faroe Islands.",
        facts: [
            "The Reykjavik Control Area (BIRD CTA) is more than 5.4 million square kilometres. It goes from the North Atlantic to the North Pole.",
            "Most of the area is oceanic. But all of it has radar or ADS-B coverage. You do not send position reports.",
            "The usual position is BIRD_S1_CTR. Iceland Radio controls the North sector.",
            "Iceland Radio also gives IFR clearances at uncontrolled airports in Greenland.",
        ],
        airports: [
            { icao: "BIKF", name: "Keflavík International", href: `${WIKI}/icelandic-airports-charts/page/bikf-keflavik-international-airport`, note: "Main international airport" },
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
