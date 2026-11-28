// Usage: npm i && node build.mjs  -> writes index.html (JSX precompiled, no Babel needed at runtime)
import {readFileSync,writeFileSync} from "node:fs";import {transformSync} from "esbuild";
const js=transformSync(readFileSync("src/app.jsx","utf8"),{loader:"jsx",jsx:"transform",target:"es2019"}).code.replace(/<\/script/gi,"<\\/script");
writeFileSync("index.html",readFileSync("src/index.template.html","utf8").replace("/*APP*/",()=>js));console.log("built index.html",js.length);
