import {cpSync, mkdirSync} from "node:fs";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const out = resolve(process.argv[2] || "dist");
mkdirSync(out, {recursive: false});
for (const path of ["css","fonts","img","js","index.html","home.html","catalog.html","product.html","about.html","contacts.html","delivery.html","menu.html","404.html","favicon.ico"]) cpSync(resolve(root,path),resolve(out,path),{recursive:true});
