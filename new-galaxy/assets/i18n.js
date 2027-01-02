export const LANGS = [
  { id: "de", hreflang: "de", label: "Deutsch", dir: "ltr" },
  { id: "en", hreflang: "en", label: "English", dir: "ltr" },
  { id: "zh", hreflang: "zh-Hans", label: "中文", dir: "ltr" },
  { id: "es", hreflang: "es", label: "Español", dir: "ltr" },
  { id: "hi", hreflang: "hi", label: "हिन्दी", dir: "ltr" },
  { id: "ar", hreflang: "ar", label: "العربية", dir: "rtl" },
  { id: "fr", hreflang: "fr", label: "Français", dir: "ltr" },
  { id: "pt", hreflang: "pt", label: "Português", dir: "ltr" },
  { id: "ru", hreflang: "ru", label: "Русский", dir: "ltr" },
  { id: "ja", hreflang: "ja", label: "日本語", dir: "ltr" },
  { id: "ko", hreflang: "ko", label: "한국어", dir: "ltr" },
  { id: "id", hreflang: "id", label: "Indonesia", dir: "ltr" }
];

const IDS = LANGS.map(l => l.id);

export function normalizeLang(tag){
  if(!tag) return "";
  const raw = String(tag).toLowerCase().replace("_", "-");
  if(raw === "zh" || raw.startsWith("zh-hans") || raw.startsWith("zh-cn") || raw.startsWith("zh-sg")) return "zh";
  const base = raw.split("-")[0];
  return IDS.includes(base) ? base : "";
}

export function detectLang(){
  const query = new URLSearchParams(location.search).get("lang");
  const fromQuery = normalizeLang(query);
  if(fromQuery) return fromQuery;
  const saved = normalizeLang(localStorage.getItem("ng-lang"));
  if(saved) return saved;
  const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  for(const item of list){
    const hit = normalizeLang(item);
    if(hit) return hit;
  }
  return "en";
}

export function langMeta(id){
  return LANGS.find(l => l.id === id) || LANGS[1];
}

export function applyDocumentLang(id){
  const meta = langMeta(id);
  document.documentElement.lang = meta.hreflang;
  document.documentElement.dir = meta.dir;
}

export function rememberLang(id){
  localStorage.setItem("ng-lang", id);
}

export async function loadPack(kind, id){
  const base = kind === "world" ? "i18n/world/" : "i18n/landing/";
  const prefix = kind === "world" ? "../assets/" : "assets/";
  const tryLoad = async (code) => {
    const res = await fetch(prefix + base + code + ".json");
    if(!res.ok) throw new Error(code);
    return res.json();
  };
  try { return await tryLoad(id); }
  catch (err) { return tryLoad("en"); }
}

export function loc(obj, lang){
  if(!obj) return {};
  if(typeof obj === "string") return obj;
  return obj[lang] || obj.en || obj.de || {};
}

export function fillLangSelect(select, current){
  if(!select) return;
  select.innerHTML = LANGS.map(l => `<option value="${l.id}">${l.label}</option>`).join("");
  select.value = current;
}
