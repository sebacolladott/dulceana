import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const repo = process.env.DULCEANA_RELEASES;
const {version} = JSON.parse(readFileSync("src-tauri/tauri.conf.json","utf8"));
const tag = "v" + version;
const dir = "src-tauri/target/release/bundle/nsis/";
const files = readdirSync(dir).filter(name => name.endsWith("_" + version + "_x64-setup.exe"));
if (files.length !== 1) throw Error("Se esperaba un instalador NSIS");
const file = files[0];
const signature = readFileSync(dir + file + ".sig","utf8").trim();
if (!signature) throw Error("Falta la firma");
const notes = readFileSync("NOVEDADES.md","utf8").trim();
const url = "https://github.com/" + repo + "/releases/download/" + tag + "/" + encodeURIComponent(file);
writeFileSync("latest.json", JSON.stringify({
  version, notes, pub_date: new Date().toISOString(),
  platforms: {"windows-x86_64": {signature, url}}
}, null, 2));
if (!process.argv.includes("--solo-manifiesto")) execFileSync("gh", ["release","create",tag,dir+file,dir+file+".sig","latest.json",
  "--repo",repo,"--title","Dulce Ana "+version,"--notes-file","NOVEDADES.md"], {stdio:"inherit"});

