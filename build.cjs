const esbuild = require("esbuild"),
  fs = require("fs");
const opts = {
  bundle: true,
  target: "es2020",
  legalComments: "none",
  nodePaths: [
    ...(process.env.NODE_PATH || "")
      .split(require("path").delimiter)
      .filter(Boolean),
  ],
};
fs.mkdirSync("dist/server", { recursive: true });
esbuild.buildSync({
  ...opts,
  entryPoints: ["src/main.js"],
  outfile: "dist/game.js",
  minify: true,
});
esbuild.buildSync({
  ...opts,
  entryPoints: ["src/room.js"],
  outfile: "dist/server/room.js",
  format: "esm",
});
fs.copyFileSync("index.html", "dist/index.html");
fs.copyFileSync("style.css", "dist/style.css");
fs.copyFileSync(
  require("path").join(require.resolve("three"), "../../LICENSE"),
  "dist/three-license.txt",
);
