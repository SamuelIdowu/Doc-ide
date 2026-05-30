import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind class names safely */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/** Format a date string into a human-readable form */
export function formatDate(dateString: string): string {
    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    }).format(new Date(dateString));
}

/** Truncate a string to a max length with ellipsis */
export function truncate(str: string, maxLength: number): string {
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength) + "…";
}

/** Generate a simple unique ID (client-side only) */
export function generateId(): string {
    return Math.random().toString(36).slice(2, 11);
}
