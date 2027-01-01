import { makeLocale } from "./language.js";
import data from "./messages.json";
export const locale = makeLocale("ftb.language", data);
export const { t, rich } = locale;
