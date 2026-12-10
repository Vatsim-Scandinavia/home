"use client"

import * as React from "react"
import { ExternalLinkIcon } from './icons/ExternalLinkIcon';

import { cn } from "../lib/utils"
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
} from "./ui/Navigation-menu"
import { communityLink, navigationSections, type NavigationSection } from "../data/navigation"

const defaultGridClassName = "grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]"

const gridClassNames: Partial<Record<NavigationSection["id"], string>> = {
    "getting-started": "grid gap-3 p-4 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]",
}

export default function Navigation() {
    return (
        <NavigationMenu className="z-20 flex items-center">
            <NavigationMenuList className="items-center text-xl">
                {navigationSections.map((section) => (
                    <NavigationMenuItem key={section.id}>
                        <NavigationMenuTrigger>{section.title}</NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <ul className={gridClassNames[section.id] ?? defaultGridClassName}>
                                {section.items.map((item) => (
                                    <ListItem
                                        key={item.title}
                                        title={item.title}
                                        href={item.href}
                                        external={item.external}
                                    >
                                        {item.description}
                                    </ListItem>
                                ))}
                            </ul>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                ))}
                <NavigationMenuItem>
                    <NavigationMenuLink href={communityLink.href} target="_blank" rel="noopener noreferrer" className={navigationMenuTriggerStyle()}>
                        {communityLink.title}
                    </NavigationMenuLink>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>
    )
}

interface NavigationListItemProps extends React.ComponentPropsWithoutRef<"a"> {
    title: string;
    external?: boolean;
}

const ListItem = React.forwardRef<HTMLAnchorElement, NavigationListItemProps>(
    ({ className, title, children, external, ...props }, ref) => {
        return (
            <li>
                <NavigationMenuLink asChild>
                    <a
                        ref={ref}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noopener noreferrer" : undefined}
                        className={cn(
                            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
                            className
                        )}
                        {...props}
                    >
                        <div className="text-sm font-medium leading-none flex items-center gap-1">
                            {title}
                            {external && <ExternalLinkIcon width="0.75rem" marginLeft="0" />}
                        </div>
                        <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                            {children}
                        </p>
                    </a>
                </NavigationMenuLink>
            </li>
        )
    })
ListItem.displayName = "ListItem"
