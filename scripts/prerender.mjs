import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { routes, render, routeMetadata } from "../dist-server/entry-server.js";

const template = await readFile("dist/index.html", "utf8");
const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
for (const path of routes) {
  const { title, canonical, tags, graph } = routeMetadata(path);
  const head = [
    '<title>' + escape(title) + '</title>',
    '<link rel="canonical" href="' + escape(canonical) + '">',
    ...Object.entries(tags).map(([key, value]) => '<meta ' + (key.startsWith("og:") ? "property" : "name") + '="' + key + '" content="' + escape(value) + '">'),
    '<script id="page-structured-data" type="application/ld+json">' + graph + '</script>',
  ].join("\n");
  const body = render(path);
  if (!body.includes("<main") || !body.includes("<h1")) throw new Error("Missing public page content for " + path);
  const output = "dist/" + path.replace(/^\/|\/$/g, "") + "/index.html";
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, template
    .replace(/<meta (?:property="og:[^"]+"|name="(?:description|twitter:[^"]+)")[^>]*>/g, "")
    .replace(/<link rel="canonical"[^>]*>/g, "")
    .replace(/<script id="json-ld-schema"[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<title>[^<]*<\/title>/, () => head)
    .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>'));
}
console.log("Verified " + routes.length + " prerendered routes");
