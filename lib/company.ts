/**
 * Centralized company information for Tecxmate
 * Update this file when company details change.
 */

export const company = {
  /** Brand/trading name */
  name: "Tecxmate",
  /** Legal names by locale */
  legalName: {
    en: "TECXMATE COMPANY LIMITED",
    vi: "CÔNG TY TNHH TECXMATE",
  },
  /** Business formation type */
  formation: "Limited Liability Company (LLC)",
  /** Headquarters address (Vietnam) */
  address: {
    street: "Villa Park Villa Compound, Bung Ong Thoan Street, Long Truong Ward",
    locality: "Ho Chi Minh City",
    country: "Vietnam",
    countryCode: "VN",
  },
  addressDisplay: {
    en: "Villa Park Compound, Ho Chi Minh City, Vietnam",
    vi: "Khu Villa Park, TP Hồ Chí Minh, Việt Nam",
    zh: "越南胡志明市 Villa Park 別墅區",
  },
  /** Tax identification number (the enterprise code) */
  taxNumber: "0319431089",
  /** When the enterprise registration certificate was issued (Niko, 2026-11-29), and where */
  registrationDate: "2026-03-06",
  registrationPlace: { en: "Ho Chi Minh City", zh: "胡志明市" },
  /** Operating markets */
  operatingMarkets: ["Taiwan", "US", "Vietnam"],
  /** Contact email */
  contactEmail: "official@tecxmate.com",
  /** Phone numbers by region (display + tel link format) */
  phone: {
    us: { display: "(+1) 617-272-9992", tel: "+16172729992" },
    tw: { display: "(+886) 966-860-602", tel: "+886966860602" },
    vn: { display: "(+84) 33-746-0602", tel: "+84337460602" },
  },
  /** Social & booking links shown in the footer */
  social: {
    facebook: "https://www.facebook.com/tecxmate",
    x: "https://x.com/tecxmate",
    instagram: "https://www.instagram.com/tecxmate",
    linkedin: "https://tw.linkedin.com/company/tecxmate",
    booking: "https://cal.com/nikolasdoan/30min",
  },
  /** Website URL */
  website: process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com",
} as const
