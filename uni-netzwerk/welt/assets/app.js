(function () {
  var cfg = window.UNI_CONFIG || {};
  var data = window.WELT_DATA || { regions: [], seedPins: [] };
  var lang = localStorage.getItem("uni-lang") === "en" ? "en" : "de";
  var current = data.regions[0] ? data.regions[0].id : null;
  var filter = "all";
  var storeKey = "uni-welt-pins";

  var copy = {
    de: {
      draft: "Entwurf · Vorschau · nicht indexiert",
      mock: "Mockup mit Beispieldaten · kein echtes Backend · Chat und Pinnwand bleiben nur in diesem Browser",
      back: "Zur Landingpage",
      example: "Beispiel",
      pick: "Region wählen",
      pickLead: "Tippe einen Planeten an. Jede Region ist ein Beispiel-Knoten.",
      groups: "Gruppen",
      meetings: "Treffen",
      events: "Events",
      pinTitle: "Pinnwand / Demo-Chat",
      pinLead: "Nur lokal in diesem Browser. Nichts wird gesendet oder gespeichert außer auf diesem Gerät.",
      namePh: "Name (Beispiel)",
      textPh: "Nachricht an die Pinnwand",
      send: "Lokal anheften",
      all: "Alle",
      event: "Events",
      help: "Hilfe",
      learn: "Lernen",
      title: "Netzwerk-Welt · Entwurf"
    },
    en: {
      draft: "Draft · Preview · not indexed",
      mock: "Mockup with sample data · no real backend · chat and pinboard stay in this browser only",
      back: "Back to the landing page",
      example: "Example",
      pick: "Choose a region",
      pickLead: "Tap a planet. Each region is an example node.",
      groups: "Groups",
      meetings: "Meetings",
      events: "Events",
      pinTitle: "Pinboard / demo chat",
      pinLead: "Local to this browser only. Nothing is sent or stored except on this device.",
      namePh: "Name (example)",
      textPh: "Message for the pinboard",
      send: "Pin locally",
      all: "All",
      event: "Events",
      help: "Help",
      learn: "Learning",
      title: "Network world · Draft"
    }
  };

  function t(key) { return copy[lang][key] || copy.de[key] || key; }

  function loadPins() {
    try {
      var raw = localStorage.getItem(storeKey);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return (data.seedPins || []).map(function (p) {
      return { id: p.id, region: p.region, kind: p.kind, name: lang === "en" ? "Demo" : "Demo", textDe: p.de, textEn: p.en, seed: true };
    });
  }

  function savePins(pins) {
    localStorage.setItem(storeKey, JSON.stringify(pins));
  }

  var pins = loadPins();

  function regionById(id) {
    return data.regions.find(function (r) { return r.id === id; });
  }

  function drawGalaxy() {
    var svg = document.getElementById("galaxy");
    var lines = "";
    for (var i = 0; i < data.regions.length; i++) {
      for (var j = i + 1; j < data.regions.length; j++) {
        var a = data.regions[i], b = data.regions[j];
        lines += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="rgba(216,195,138,.18)" />';
      }
    }
    var nodes = data.regions.map(function (r) {
      var label = r[lang].name;
      var active = r.id === current;
      return '<g class="planet" data-id="' + r.id + '" tabindex="0" role="button" aria-label="' + label + '">' +
        '<circle cx="' + r.x + '" cy="' + r.y + '" r="' + (r.r + (active ? 8 : 0)) + '" fill="' + r.color + '" opacity="' + (active ? "1" : ".82") + '"/>' +
        '<circle cx="' + (r.x - 8) + '" cy="' + (r.y - 8) + '" r="' + (r.r / 3) + '" fill="#fff6" />' +
        '<text x="' + r.x + '" y="' + (r.y + r.r + 22) + '" text-anchor="middle" fill="#f6f1e6">' + label + "</text>" +
        "</g>";
    }).join("");
    svg.innerHTML = lines + nodes;
    svg.querySelectorAll(".planet").forEach(function (node) {
      function activate() { current = node.getAttribute("data-id"); render(); }
      node.addEventListener("click", activate);
      node.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); activate(); }
      });
    });
  }

  function fillList(id, items) {
    var root = document.getElementById(id);
    root.innerHTML = "";
    (items || []).forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item;
      root.appendChild(li);
    });
  }

  function renderRegion() {
    var r = regionById(current);
    if (!r) {
      document.getElementById("regionName").textContent = t("pick");
      document.getElementById("regionBlurb").textContent = t("pickLead");
      return;
    }
    document.getElementById("regionName").textContent = r[lang].name;
    document.getElementById("regionBlurb").textContent = r[lang].blurb;
    fillList("groups", r.groups[lang]);
    fillList("meetings", r.meetings[lang]);
    fillList("events", r.events[lang]);
  }

  function renderFilters() {
    var root = document.getElementById("filters");
    root.innerHTML = "";
    ["all", "event", "help", "learn"].forEach(function (kind) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.textContent = t(kind);
      btn.setAttribute("aria-pressed", filter === kind ? "true" : "false");
      btn.addEventListener("click", function () { filter = kind; renderPins(); renderFilters(); });
      root.appendChild(btn);
    });
  }

  function renderPins() {
    var root = document.getElementById("pins");
    root.innerHTML = "";
    pins.filter(function (p) {
      return (filter === "all" || p.kind === filter) && (!current || p.region === current || p.region === "all");
    }).forEach(function (p) {
      var li = document.createElement("li");
      var text = p.seed ? (lang === "en" ? p.textEn : p.textDe) : p.text;
      li.textContent = (p.name ? p.name + ": " : "") + text;
      root.appendChild(li);
    });
  }

  function applyChrome() {
    document.documentElement.lang = lang;
    document.title = t("title");
    document.getElementById("draft").textContent = t("draft");
    document.getElementById("mock").textContent = t("mock");
    document.getElementById("back").textContent = t("back");
    document.getElementById("exLabel").textContent = t("example");
    document.getElementById("gTitle").textContent = t("groups");
    document.getElementById("mTitle").textContent = t("meetings");
    document.getElementById("eTitle").textContent = t("events");
    document.getElementById("pinTitle").textContent = t("pinTitle");
    document.getElementById("pinLead").textContent = t("pinLead");
    document.getElementById("pinName").placeholder = t("namePh");
    document.getElementById("pinText").placeholder = t("textPh");
    document.getElementById("pinSend").textContent = t("send");
    var world = (cfg.names && cfg.names.world) || "Netzwerk-Welt";
    document.getElementById("brandName").textContent = world;
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });
  }

  function render() {
    applyChrome();
    drawGalaxy();
    renderRegion();
    renderFilters();
    renderPins();
  }

  document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      lang = btn.getAttribute("data-lang") === "en" ? "en" : "de";
      localStorage.setItem("uni-lang", lang);
      render();
    });
  });

  document.getElementById("pinForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = document.getElementById("pinName").value.trim() || (lang === "en" ? "Guest" : "Gast");
    var text = document.getElementById("pinText").value.trim();
    if (!text) return;
    pins.unshift({ id: "u" + Date.now(), region: current || "all", kind: "help", name: name, text: text, seed: false });
    savePins(pins);
    document.getElementById("pinText").value = "";
    renderPins();
  });

  render();
})();
