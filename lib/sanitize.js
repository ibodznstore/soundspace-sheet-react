const ENTITY_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
};

const ENTITY_RE = /[&<>"']/g;

export function escapeHtml(str) {
  if (typeof str !== "string") return str;
  return str.replace(ENTITY_RE, (ch) => ENTITY_MAP[ch]);
}

export function sanitizeText(str) {
  if (typeof str !== "string") return str;
  return str
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .trim();
}
