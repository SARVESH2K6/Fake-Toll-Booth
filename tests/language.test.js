import { test } from "node:test";
import assert from "node:assert/strict";
import data from "../src/messages.json" with { type: "json" };
import { makeLocale, names, preferred } from "../src/language.js";
const locale = makeLocale("locale.fixture", data);
test("Browser variants select the closest supported language", () => {
  assert.equal(preferred(["xx", "pt-PT"]), "pt-BR");
  assert.equal(preferred(["ur-PK"]), "ur");
  assert.equal(preferred(["xx"]), "en");
});
test("Every locale renders shop, HUD and patrol messages with all values intact", () => {
  assert.equal(Object.keys(names).length, 25);
  for (const l of Object.keys(names).slice(1)) {
    locale.use(l, false);
    const { t } = locale;
    globalThis.__untranslated = new Set();
    for (const s of [
      "Collect $30",
      "COPS INCOMING — HIDE EVERYTHING! 3.1s",
      "Room code  P01RTY",
      "Golden Mega-Plaza · $15,000",
      "Resume · Classic / Empire",
      "Save now",
      "Saved to Patch",
      "Device saved · sync pending",
      "Cashier hired",
      "Lanes 2–4 · on duty",
      "Contract paid +$60",
      "Bill group 2/3",
    ]) {
      assert.doesNotMatch(t(s), /[{}]|NaN|undefined/);
    }
    assert.deepEqual([...globalThis.__untranslated], []);
    assert(t("Room code  P01RTY").includes("P01RTY"));
    assert(t("Collect $30").includes("$30"));
    assert(t("Cashier hired").includes(t("Cashier")));
    assert(t("Controls [Esc]").includes("[Esc]"));
    assert(t("Sound [M]").includes("[M]"));
    delete globalThis.__untranslated;
  }
});
