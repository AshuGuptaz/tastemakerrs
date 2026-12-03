/**
 * Customer-typed text that goes into OUR outbound email/SMS can be addressed to
 * a contact the sender never proved they own, so it must not carry links (mail
 * clients auto-link bare domains) — otherwise our domain can deliver phishing.
 */
const LINK =
  /(?:https?:\/\/|www\.)\S*|[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.(?:com|in|net|org|io|co|xyz|top|info|ly|me|app|link|ru|biz|site|online|shop|click)(?![\p{L}\p{N}])\S*/giu;

export function stripLinks(s: string): string {
  return String(s).replace(LINK, "").replace(/\s{2,}/g, " ").trim();
}
