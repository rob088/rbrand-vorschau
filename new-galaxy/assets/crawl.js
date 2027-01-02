export const CRAWL = {
  de: {
    kicker: "New Galaxy",
    title: "Das neue Zeitalter beginnt",
    skip: "Überspringen",
    replay: "Intro erneut",
    lines: [
      "Alle Menschen sind gleichberechtigt.",
      "Ein bedingungsloses Grundeinkommen trägt das Leben. Arbeit bleibt frei gewählt.",
      "Zuerst bauen wir diese Welt um. Die Neue Welt ist der Anfang.",
      "Danach öffnet sich Galactic Living im Sonnensystem. Es ist Platz für alle.",
      "Warum jetzt: Energie, Schutz der Erde und ein fairer Zugang zum All werden heute entschieden.",
      "Wer mitbauen will, ist eingeladen. Wir bauen das gemeinsam."
    ]
  },
  en: {
    kicker: "New Galaxy",
    title: "A new age begins",
    skip: "Skip",
    replay: "Replay intro",
    lines: [
      "All people stand as equals.",
      "An unconditional basic income carries life. Work stays freely chosen.",
      "First we rebuild this world. The Neue Welt is the beginning.",
      "Then Galactic Living opens across the solar system. There is room for everyone.",
      "Why now: energy, protection of Earth and fair access to space are being decided today.",
      "Whoever wants to build along is invited. We build this together."
    ]
  }
};

export function crawlCopy(lang, pack){
  if(pack && pack.crawl) return pack.crawl;
  return CRAWL[lang] || CRAWL.en;
}

export function mountCrawl(root, copy, onDone){
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.hidden = false;
  root.innerHTML = `
    <div class="crawl-stars" aria-hidden="true"></div>
    <div class="crawl-stage ${reduce ? "static" : ""}">
      <p class="crawl-kicker">${copy.kicker}</p>
      <h2>${copy.title}</h2>
      <div class="crawl-text">${copy.lines.map(line => `<p>${line}</p>`).join("")}</div>
    </div>
    <div class="crawl-actions">
      <button type="button" class="btn" data-crawl="skip">${copy.skip}</button>
    </div>`;
  let timer = 0;
  const finish = () => {
    clearTimeout(timer);
    root.hidden = true;
    root.innerHTML = "";
    onDone();
  };
  root.querySelector("[data-crawl=skip]").addEventListener("click", finish);
  if(!reduce) timer = setTimeout(finish, 26000);
  return finish;
}
