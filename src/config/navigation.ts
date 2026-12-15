/**
 * Site navigation. Room and legal links are structural (they exist as routes),
 * so they live in code rather than in CMS section JSON.
 */
export interface NavItem {
  label: string
  href: string
}

export const PRIMARY_NAV: readonly NavItem[] = [
  { label: "Bistro", href: "/bistro" },
  { label: "Sääli", href: "/saali" },
  { label: "Zigarrenlounge", href: "/zigarrenlounge" },
  { label: "Wine Room", href: "/wine-room" },
  { label: "Events", href: "/events" },
  { label: "News", href: "/news" },
  { label: "Kontakt", href: "/kontakt" },
]

/** Footer menu mirrors the primary nav. */
export const FOOTER_MENU: readonly NavItem[] = PRIMARY_NAV

export const FOOTER_LEGAL: readonly NavItem[] = [
  { label: "Datenschutz", href: "/datenschutz" },
  { label: "Impressum", href: "/impressum" },
]

import { RESERVATION_HASH } from "~/config/opentable"

/** Opens the OpenTable reservation dialog (see ReservationDialog). */
export const RESERVATION_HREF = `#${RESERVATION_HASH}`

export const GIFT_CARD_HREF =
  "https://mylightspeed.app/giftcard/12eaaad6-1f90-4516-ab15-5f990db4039f/menu"

export const SOCIAL_LINKS: readonly NavItem[] = [
  { label: "Instagram", href: "https://www.instagram.com/bistrozurlinde" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/bistrozurlinde/home/",
  },
  {
    label: "Google Maps",
    href: "https://maps.google.com/?q=Untere+Hauptstrasse+15B,+4665+Oftringen",
  },
]

export const CONTACT_COMPANY = "Bistro zur Linde GmbH"
export const CONTACT_ADDRESS = ["Untere Hauptstrasse 15B", "4665 Oftringen"]
export const CONTACT_PHONE = "+41 62 788 60 69"
export const CONTACT_EMAIL = "reservation@bistrozurlinde.ch"

export const OPENING_HOURS = [
  "Mo–Fr: 11:00–14:00 & 17:00–23:00 Uhr",
  "Sa: 17:00–23:30",
  "So: Geschlossen",
]

/** Shown next to Sunday hours in the footer; mailto uses CONTACT_EMAIL. */
export const OPENING_HOURS_EVENTS_NOTE = "Events auf Anfrage"

export const HOLIDAY_HOURS_HEADING = "Festtage & Betriebsferien"

export const HOLIDAY_HOURS = [
  "24.–26. Dezember 2026: Geschlossen",
  "31. Dezember 2026 (Silvester): Geöffnet",
  "1.–10. Januar 2027: Geschlossen",
]

export const KITCHEN_HOURS = [
  "Mo–Fr: 11:30–13:30 & 18:00–22:00",
  "Sa: 18:00–22:00",
  "So: Geschlossen",
]
