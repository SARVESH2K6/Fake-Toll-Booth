// All strings are bundled. Room state, save identifiers and player names stay unchanged.
export const names = {
  en: "English",
  ru: "Русский",
  ur: "اردو",
  hi: "हिन्दी",
  es: "Español",
  "pt-BR": "Português (Brasil)",
  fr: "Français",
  de: "Deutsch",
  ar: "العربية",
  zh: "简体中文",
  ja: "日本語",
  ko: "한국어",
  it: "Italiano",
  tr: "Türkçe",
  id: "Bahasa Indonesia",
  pl: "Polski",
  nl: "Nederlands",
  vi: "Tiếng Việt",
  th: "ไทย",
  bn: "বাংলা",
  fa: "فارسی",
  uk: "Українська",
  ms: "Bahasa Melayu",
  ta: "தமிழ்",
  te: "తెలుగు",
};
const keys = Object.keys(names);
export function preferred(languages = []) {
  for (const tag of languages) {
    const code = tag.toLowerCase().split(/[-_]/)[0];
    const match = keys.find((k) => k.split("-")[0] === code);
    if (match) return match;
  }
  return "en";
}
const isolate = (s) =>
  /[\u0600-\u06ff]/.test(s) ? s : "\u2066" + s + "\u2069";
const fields = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
export function makeLocale(key, data) {
  const catalog = new Map(),
    patterns = [];
  for (const [src, translations] of Object.entries(data)) {
    const row = [src, ...translations];
    if (
      row.length !== keys.length ||
      row.some(
        (s) => !s || fields(s).sort().join() !== fields(src).sort().join(),
      )
    )
      throw Error("Translation columns or placeholders: " + src);
    if (catalog.has(src)) throw Error("Duplicate translation: " + src);
    catalog.set(src, row);
    if (src.includes("{")) {
      const parts = src.split(/\{\w+\}/),
        ids = fields(src);
      let re = parts
        .map(
          (p, i) =>
            p.replace(/[.*+?^$()|[\]\\]/g, "\\$&") +
            (i < ids.length ? (ids[i] === "n" ? "([0-9.,]+)" : "(.+?)") : ""),
        )
        .join("");
      patterns.push([new RegExp("^" + re + "$"), ids, row]);
    }
  }
  let lang, idx, numbers, decimal;
  function use(code, save = true) {
    if (!keys.includes(code)) return;
    lang = code;
    idx = keys.indexOf(code);
    const locale =
      ({ es: "es-MX", hi: "hi-IN", en: "en-US" }[code] || code) + "-u-nu-latn";
    numbers = new Intl.NumberFormat(locale);
    decimal = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.classList.toggle(
        "rtl",
        ["ur", "ar", "fa"].includes(lang),
      );
    }
    if (save)
      try {
        localStorage.setItem(key, lang);
      } catch {}
  }
  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {}
  use(
    keys.includes(saved)
      ? saved
      : preferred(globalThis.navigator?.languages || []),
    false,
  );
  function amount(s) {
    return s.replace(
      /\$(\d[\d,]*)(\.\d+)?/g,
      (_, whole, dec) =>
        "$" +
        (dec ? decimal : numbers).format(
          Number(whole.replaceAll(",", "") + (dec || "")),
        ),
    );
  }
  function word(s, depth = 0) {
    if (!s || depth > 6) return s;
    const row = catalog.get(s);
    if (row) return amount(row[idx]);
    const sub = (x) => word(x, depth + 1);
    const rtl = ["ur", "fa", "ar"].includes(lang);
    if (s.includes(" &nbsp; "))
      return s.split(" &nbsp; ").map(sub).join(" &nbsp; ");
    if (s.startsWith("⚠ ") || s.startsWith("✓ ") || s.startsWith("✕ "))
      return s.slice(0, 2) + sub(s.slice(2));
    if (s === "Classic / Empire") return sub("Classic") + " / " + sub("Empire");
    if (s.includes(" · ") && !s.startsWith("Time! "))
      return s.split(" · ").map(sub).join(" · ");
    if (s.startsWith("Buy the Golden Mega-Plaza to travel. "))
      return (
        sub("Buy the Golden Mega-Plaza to travel.") +
        " " +
        sub(s.slice("Buy the Golden Mega-Plaza to travel. ".length))
      );

    if (!/[a-z]/i.test(s)) return amount(s);
    for (const [re, ids, values] of patterns) {
      const match = re.exec(s);
      if (!match) continue;
      const vars = {};
      ids.forEach((id, i) => {
        const v = match[i + 1];
        const formatted =
          id === "name" || id === "code"
            ? v
            : id === "n"
              ? v.includes(".")
                ? decimal.format(+v)
                : numbers.format(+v)
              : sub(v);
        vars[id] = rtl ? isolate(formatted) : formatted;
      });
      return values[idx].replace(/\{(\w+)\}/g, (_, id) => vars[id]);
    }
    const mark = s.match(
      /^(✓ |✕ |⚠ |★ |[↑↗→↘↓↙←↖] |0\d \/ |[1-9] · )(.+)$/,
    );
    if (mark) return mark[1] + sub(mark[2]);
    if (globalThis.__untranslated && /[a-z]{2}/i.test(s))
      globalThis.__untranslated.add(s);
    return amount(s);
  }
  function t(text) {
    if (!text || lang === "en" || typeof text !== "string") return text;
    return text.replace(
      /^(\s*)([\s\S]*?)(\s*)$/,
      (_, l, s, r) => l + word(s) + r,
    );
  }
  // Only pass internally generated game markup. Never interpret translated strings as tags.
  function rich(html) {
    if (lang === "en" || !html) return html;
    return html.replace(/<[^>]*>|[^<]+/g, (part) => {
      if (part[0] === "<")
        return part.replace(
          /\b(aria-label|title|placeholder)="([^"]+)"/g,
          (_, attr, text) =>
            attr + '="' + t(text).replaceAll('"', "&quot;") + '"',
        );
      return t(part.replaceAll("&amp;", "&")).replaceAll("<", "&lt;");
    });
  }
  function choices() {
    return keys
      .map(
        (k) =>
          '<option lang="' +
          k +
          '" value="' +
          k +
          '" ' +
          (k === lang ? "selected" : "") +
          ">" +
          names[k] +
          "</option>",
      )
      .join("");
  }
  return {
    t,
    rich,
    use,
    choices,
    catalog,
    get lang() {
      return lang;
    },
    get index() {
      return idx;
    },
  };
}
