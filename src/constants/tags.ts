/**
 * Central tag registry - use these constants instead of raw strings so tags
 * stay consistent. Filter at runtime with --grep / --grep-invert.
 */
export const TAGS = {
  smoke: '@smoke',           // fast, critical-path checks
  regression: '@regression', // full suite
  e2e: '@e2e',               // multi-step business flows
  auth: '@auth',             // login / logout
  employee: '@employee',     // PIM employee features
  rbac: '@rbac',             // role-based access
  negative: '@negative',     // invalid input / error paths
} as const;
