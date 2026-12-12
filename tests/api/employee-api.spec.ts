import { test, expect } from "@playwright/test";
import { ENV } from "../../config/environment";
import { ADMIN_STORAGE_STATE } from "../../src/constants/paths";
import { TAGS } from "../../src/constants/tags";

test.describe(
  "Employee API validation",
  { tag: [TAGS.api, TAGS.regression] },
  () => {
    test("Admin can retrieve employees through the API", async ({
      playwright,
    }) => {
      const apiContext = await playwright.request.newContext({
        baseURL: ENV.baseURL,
        storageState: ADMIN_STORAGE_STATE,
        extraHTTPHeaders: {
          Accept: "application/json",
        },
      });

      try {
        const response = await apiContext.get(
          "/web/index.php/api/v2/pim/employees?limit=1&offset=0",
        );

        expect(response.status()).toBe(200);

        const responseBody = await response.json();

        expect(responseBody).toHaveProperty("data");
        expect(Array.isArray(responseBody.data)).toBeTruthy();
      } finally {
        await apiContext.dispose();
      }
    });
  },
);
