import path from 'path';

/** Saved admin session, produced by tests/setup/auth.setup.ts */
export const ADMIN_STORAGE_STATE = path.resolve(__dirname, '..', '..', '.auth', 'admin.json');
