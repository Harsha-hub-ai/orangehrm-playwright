import { test } from '@playwright/test';

/**
 * Wraps an action in test.step so it shows up as a named, nested step in the
 * HTML report and trace viewer. Safe to call from page objects.
 */
export async function step<T>(title: string, body: () => Promise<T>): Promise<T> {
  return test.step(title, body, { box: true });
}
