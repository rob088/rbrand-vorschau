import * as content from "./content.js";
import * as galaxy from "./galaxy-content.js";

function resolve(root, path){
  if(!path) return root;
  const parts = path.split(".");
  let node = root;
  for(const part of parts){
    if(node == null) return null;
    node = node[part];
  }
  return node;
}

export async function applyWorldLocale(lang){
  if(lang === "de" || lang === "en") return;
  let pack;
  try {
    const prefix = location.pathname.includes("/world/") ? "../assets/" : "assets/";
    const res = await fetch(prefix + "i18n/world-copy/" + lang + ".json");
    if(!res.ok) return;
    pack = await res.json();
  } catch (err) {
    return;
  }
  const roots = { content, galaxy };
  Object.entries(pack).forEach(([path, value]) => {
    const parts = path.split(".");
    const key = parts.pop();
    const parent = resolve(roots[parts[0]], parts.slice(1).join("."));
    if(!parent) return;
    const node = parent[key];
    if(typeof node === "string") parent[key] = { de: node, en: node, [lang]: value };
    else if(node && typeof node === "object") node[lang] = value;
  });
}
