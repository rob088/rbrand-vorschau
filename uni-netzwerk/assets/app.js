(function () {
  var cfg = window.UNI_CONFIG || {};
  var i18n = window.UNI_I18N || { de: {}, en: {} };
  var lang = localStorage.getItem("uni-lang") === "en" ? "en" : "de";
  var members = 1000;

  function t(key) {
    return (i18n[lang] && i18n[lang][key]) || (i18n.de && i18n.de[key]) || key;
  }

  function euro(n) {
    return new Intl.NumberFormat(lang === "en" ? "en-GB" : "de-DE", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0
    }).format(n);
  }

  function applyNames() {
    var names = cfg.names || {};
    document.querySelectorAll("[data-cfg]").forEach(function (el) {
      var key = el.getAttribute("data-cfg");
      if (names[key]) el.textContent = names[key];
    });
  }

  function applyI18n() {
    document.documentElement.lang = lang;
    document.title = t("title");
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });
    applyNames();
    renderBudget();
    renderCalc();
    setCluster(currentNode);
  }

  var splitLabels = {
    meetings: "bMeet",
    infra: "bInfra",
    gatherings: "bGather",
    spaces: "bSpaces",
    support: "bSupport"
  };

  function renderBudget() {
    var root = document.getElementById("budgetBars");
    if (!root) return;
    root.innerHTML = "";
    (cfg.exampleSplit || []).forEach(function (row) {
      var pct = Math.round(row.share * 100);
      var wrap = document.createElement("div");
      wrap.className = "bar-row";
      wrap.innerHTML =
        "<span>" + t(splitLabels[row.id] || row.id) + "</span>" +
        "<div class='bar'><span style='width:" + pct + "%'></span></div>" +
        "<strong>" + pct + " %</strong>";
      root.appendChild(wrap);
    });
  }

  function renderCalc() {
    var fee = cfg.feeEuro || 10;
    var month = members * fee;
    var monthEl = document.getElementById("monthBudget");
    var yearEl = document.getElementById("yearBudget");
    var alloc = document.getElementById("calcAlloc");
    if (monthEl) monthEl.textContent = euro(month);
    if (yearEl) yearEl.textContent = euro(month * 12);
    if (!alloc) return;
    alloc.innerHTML = "";
    (cfg.exampleSplit || []).forEach(function (row) {
      var line = document.createElement("div");
      line.className = "bar-row";
      var amount = Math.round(month * row.share);
      line.innerHTML =
        "<span>" + t(splitLabels[row.id] || row.id) + "</span>" +
        "<div class='bar'><span style='width:" + Math.round(row.share * 100) + "%'></span></div>" +
        "<strong>" + euro(amount) + "</strong>";
      alloc.appendChild(line);
    });
    document.querySelectorAll("#milestones button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.value) === members ? "true" : "false");
    });
  }

  function setMembers(n) {
    members = Math.max(0, Math.min(200000, Number(n) || 0));
    var input = document.getElementById("members");
    var range = document.getElementById("membersRange");
    if (input) input.value = members;
    if (range) range.value = Math.min(members, 100000);
    renderCalc();
  }

  var currentNode = "live";
  var nodeCopy = {
    live: { title: "s1t", text: "s1d" },
    work: { title: "s2t", text: "s2d" },
    land: { title: "s3t", text: "s3d" }
  };

  function setCluster(id) {
    currentNode = id || "live";
    var copy = nodeCopy[currentNode] || nodeCopy.live;
    var name = document.getElementById("clusterName");
    var text = document.getElementById("clusterText");
    if (name) name.textContent = t(copy.title);
    if (text) text.textContent = t(copy.text);
    document.querySelectorAll(".node").forEach(function (node) {
      node.style.opacity = node.getAttribute("data-node") === currentNode ? "1" : ".72";
    });
  }

  function buildMilestones() {
    var root = document.getElementById("milestones");
    if (!root) return;
    root.innerHTML = "";
    (cfg.milestones || [1000, 10000, 100000]).forEach(function (n) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.value = String(n);
      btn.textContent = new Intl.NumberFormat(lang === "en" ? "en-GB" : "de-DE").format(n);
      btn.addEventListener("click", function () { setMembers(n); });
      root.appendChild(btn);
    });
  }

  document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      lang = btn.getAttribute("data-lang") === "en" ? "en" : "de";
      localStorage.setItem("uni-lang", lang);
      closeMenu();
      buildMilestones();
      applyI18n();
    });
  });

  var menuBtn = document.getElementById("menuBtn");
  var navLinks = document.getElementById("navLinks");
  function closeMenu() {
    if (!navLinks || !menuBtn) return;
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  var membersInput = document.getElementById("members");
  var membersRange = document.getElementById("membersRange");
  if (membersInput) membersInput.addEventListener("input", function () { setMembers(membersInput.value); });
  if (membersRange) membersRange.addEventListener("input", function () { setMembers(membersRange.value); });

  document.querySelectorAll(".node").forEach(function (node) {
    function activate() { setCluster(node.getAttribute("data-node")); }
    node.addEventListener("click", activate);
    node.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); activate(); }
    });
  });

  var form = document.getElementById("joinForm");
  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var data = new FormData(form);
      var subject = lang === "en" ? (cfg.mailtoSubjectEn || "Interest") : (cfg.mailtoSubjectDe || "Interesse");
      var roleMap = { live: "joinLive", work: "joinWork", learn: "joinLearn", help: "joinHelp" };
      var roleKey = roleMap[data.get("role")] || "joinLive";
      var body = [
        "Name: " + (data.get("name") || ""),
        (lang === "en" ? "City/region: " : "Stadt/Region: ") + (data.get("city") || ""),
        (lang === "en" ? "Interest: " : "Interesse: ") + t(roleKey),
        "",
        data.get("msg") || ""
      ].join("\n");
      var mail = cfg.contactEmail || "brandtrobin1007@gmail.com";
      window.location.href = "mailto:" + mail +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
    });
  }

  buildMilestones();
  applyI18n();
  setMembers(1000);
})();
