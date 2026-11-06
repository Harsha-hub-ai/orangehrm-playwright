/** Escape a string for safe use inside a RegExp. */
export const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Exact (whole-text) match RegExp, whitespace tolerant. */
export const exactText = (value: string): RegExp => new RegExp(`^\\s*${escapeRegExp(value)}\\s*$`);
