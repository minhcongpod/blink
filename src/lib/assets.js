// All Figma-exported assets live in src/assets/f. a("bell") -> url of bell.svg/png
const files = import.meta.glob("../assets/f/*", { eager: true, query: "?url", import: "default" });
const map = {};
for (const [p, url] of Object.entries(files)) map[p.split("/").pop().replace(/\.(svg|png|jpe?g|webp)$/, "")] = url;
export const a = (name) => {
  if (!map[name] && import.meta.env.DEV) console.warn("missing asset", name);
  return map[name];
};
export const has = (name) => !!map[name];
