/**
 * Legal document configuration. Bump *_VERSION whenever the published text
 * changes — consent records store the version accepted so re-acceptance can
 * be required for material updates.
 */
export const TERMS_VERSION = "2026-01-01";
export const PRIVACY_VERSION = "2026-01-01";

/**
 * Business contact details are not yet finalized — placeholders are rendered
 * in italics on the legal pages until real values are provided.
 */
export const LEGAL_CONTACT = {
  email: "[privacy@wearyourdesign.example]",
  address: "[Registered business address — to be updated]",
  grievanceOfficer: "[Grievance officer name & contact — to be updated]",
} as const;
