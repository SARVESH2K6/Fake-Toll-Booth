// Bundle a standalone, local preview without a Patch account or network.
const fs = require("node:fs");
const fromDist = (file) => fs.readFileSync("dist/" + file, "utf8");
const license = fromDist("three-license.txt");
const css = fromDist("style.css");
const js = fromDist("game.js").replace(/<\/script/gi, "<\\/script");
const html = fromDist("index.html")
  .replace(/<link rel="stylesheet"[^>]*>/, () => "<style>" + css + "</style>")
  .replace(
    '<script src="./game.js"></script>',
    () => "<script>" + js + "</script>",
  )
  .replace("</head>", () => "<!-- " + license + " -->\n</head>");
fs.mkdirSync("offline", { recursive: true });
fs.writeFileSync("offline/Fake-Toll-Booth-Empire.html", html);
