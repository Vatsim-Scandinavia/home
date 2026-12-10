"use client"

import * as React from "react"
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "./ui/sheet"
import { Button } from "./ui/button"
import { Menu, ChevronDown, ExternalLink } from "lucide-react"
import ThemeToggle from "./ThemeToggle"
import { cn } from "../lib/utils"
import { communityLink, navigationSections, type NavigationItem } from "../data/navigation"

function MobileNavSection({ 
    title, 
    items, 
    onLinkClick 
}: { 
    title: string
    items: NavigationItem[]
    onLinkClick: () => void
}) {
    const [isOpen, setIsOpen] = React.useState(false)

    return (
        <div className="border-b border-white/10 pb-3">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex w-full items-center justify-between py-3 text-base font-medium transition-colors hover:text-primary"
            >
                {title}
                <ChevronDown 
                    className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        isOpen && "rotate-180"
                    )}
                />
            </button>
            {isOpen && (
                <div className="space-y-2 pl-4 pt-2 pb-2">
                    {items.map((item) => (
                        <a
                            key={item.title}
                            href={item.href}
                            target={item.external ? "_blank" : undefined}
                            rel={item.external ? "noopener noreferrer" : undefined}
                            onClick={onLinkClick}
                            className="block rounded-md p-3 transition-colors hover:bg-white/5"
                        >
                            <div className="flex items-center gap-2 text-sm font-medium">
                                {item.title}
                                {item.external && <ExternalLink className="h-3 w-3" />}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {item.description}
                            </p>
                        </a>
                    ))}
                </div>
            )}
        </div>
    )
}

export default function MobileMenu() {
    const [open, setOpen] = React.useState(false)

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden text-white hover:bg-secondary/80">
                    <Menu className="h-6 w-6 text-white" />
                    <span className="sr-only">Toggle menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px] bg-secondary text-white overflow-y-auto border-white/10">
                <SheetHeader>
                    <SheetTitle className="text-white text-left">Navigation</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-1 mt-6">
                    {navigationSections.map((section) => (
                        <MobileNavSection
                            key={section.id}
                            title={section.title}
                            items={section.items}
                            onLinkClick={() => setOpen(false)}
                        />
                    ))}
                    <div className="border-b border-white/10 pb-3">
                        <a
                            href={communityLink.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2 py-3 text-base font-medium transition-colors hover:text-primary"
                        >
                            {communityLink.title}
                            <ExternalLink className="h-4 w-4" />
                        </a>
                    </div>
                    <div className="pt-4 mt-2">
                        <ThemeToggle />
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    )
}

