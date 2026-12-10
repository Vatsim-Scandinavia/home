export type NavigationItem = {
    title: string
    href: string
    description: string
    external?: boolean
}

export type NavigationSection = {
    id: "getting-started" | "pilots" | "controllers" | "about"
    title: string
    items: NavigationItem[]
}

export const navigationSections: NavigationSection[] = [
    {
        id: "getting-started",
        title: "Getting Started",
        items: [
            {
                title: "New to VATSIM",
                href: "https://vatsim.net/docs/basics/getting-started",
                description: "VATSIM 101",
                external: true,
            },
            {
                title: "Joining VATSCA",
                href: "https://wiki.vatsim-scandinavia.org/books/getting-started-AVr/chapter/joining-vatsim-scandinavia",
                description: "Transferring to Scandinavia",
                external: true,
            },
            {
                title: "ATC Training",
                href: "https://cc.vatsim-scandinavia.org/",
                description: "Apply to become a controller",
                external: true,
            },
            {
                title: "Pilot Training",
                href: "https://wiki.vatsim-scandinavia.org/shelves/pilot-training",
                description: "Information and applications",
                external: true,
            },
        ],
    },
    {
        id: "pilots",
        title: "Pilots",
        items: [
            {
                title: "Airports & Charts",
                href: "https://wiki.vatsim-scandinavia.org/shelves/pilots",
                description: "Our airports with charts and procedures",
                external: true,
            },
            {
                title: "Available Stands",
                href: "https://stands.vatsim-scandinavia.org/",
                description: "Live map for unoccupied stands",
                external: true,
            },
            {
                title: "Events",
                href: "https://events.vatsim-scandinavia.org/",
                description: "Overview of our upcoming events",
                external: true,
            },
            {
                title: "Event Booking",
                href: "https://booking.vatsim-scandinavia.org/",
                description: "Book slots for our larger events here",
                external: true,
            },
        ],
    },
    {
        id: "controllers",
        title: "Controllers",
        items: [
            {
                title: "Wiki",
                href: "https://wiki.vatsim-scandinavia.org/",
                description: "Documents and procedures",
                external: true,
            },
            {
                title: "Control Center",
                href: "https://cc.vatsim-scandinavia.org/",
                description: "Rosters, bookings and applications",
                external: true,
            },
            {
                title: "Training Department",
                href: "https://wiki.vatsim-scandinavia.org/books/training-documents",
                description: "FAQ and training-related policies",
                external: true,
            },
            {
                title: "Visiting Controllers",
                href: "https://wiki.vatsim-scandinavia.org/books/training-documents/page/visiting-external-controllers",
                description: "Information regarding visiting ratings",
                external: true,
            },
        ],
    },
    {
        id: "about",
        title: "About",
        items: [
            {
                title: "Staff",
                href: "/about/staff",
                description: "Roles and contact information",
            },
            {
                title: "Contact Us",
                href: "/about/contact",
                description: "Get in touch with us",
            },
            {
                title: "Constitution & Policies",
                href: "https://wiki.vatsim-scandinavia.org/shelves/vacc-documents",
                description: "Privacy, graphical profile & more",
                external: true,
            },
            {
                title: "Donations",
                href: "/about/donations",
                description: "Help us keep VATSCA running!",
            },
        ],
    },
]

export const communityLink = {
    title: "Community",
    href: "https://forum.vatsim-scandinavia.org",
}
