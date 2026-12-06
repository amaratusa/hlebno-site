import {cpSync, mkdirSync, readFileSync, unlinkSync, writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const out = resolve(process.argv[2] || "dist");
mkdirSync(out, {recursive: false});
for (const path of ["css","fonts","img","js","index.html","home.html","catalog.html","product.html","about.html","contacts.html","delivery.html","menu.html","404.html","favicon.ico","privacy-v1.html","consent-v1.html"]) cpSync(resolve(root,path),resolve(out,path),{recursive:true});

for (const file of ["css/buyer.css","js/buyer.js"]) unlinkSync(resolve(out,file));
for (const name of ["index.html","home.html","catalog.html","product.html","about.html","contacts.html","delivery.html","404.html"]) {
  const file = resolve(out,name);
  writeFileSync(file, readFileSync(file,"utf8").replace(/<!-- buyer-(drawer|tools):start -->[\s\S]*?<!-- buyer-\1:end -->/g, "").replaceAll('<a class="buyer-entry" href="buyer.html">Личный кабинет</a>', '').replace('  <link rel="stylesheet" href="css/buyer.css">\n',''));
}
