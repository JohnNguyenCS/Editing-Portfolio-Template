const $ = (sel) => document.querySelector(sel);

function escapeHtml(str){
  return String(str ?? "").replace(/[&<>"']/g, function(m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
  });
}

function pickCategoryId(){
  const params = new URLSearchParams(window.location.search);
  return (params.get("cat") || "cat1").toLowerCase();
}

function getCategoryConfig(catId){
  const cats = window.TRUSTED_CATEGORIES || {};
  const all = [...(cats.main || []), ...(cats.more || [])];
  return all.find(c => (c.id || "").toLowerCase() === catId) || (cats.main || [])[0];
}

function renderTabs(activeId){
  const tabs = $("#trustedTabs");
  const cats = window.TRUSTED_CATEGORIES || {};
  if(!tabs) return;
  const all = [...(cats.main || []), ...(cats.more || [])];

  tabs.innerHTML = all.map(c => {
    const id = (c.id || "").toLowerCase();
    const isActive = id === activeId;
    return `
      <a class="tab-btn ${isActive ? "active" : ""}"
         href="trusted.html?cat=${encodeURIComponent(id)}"
         aria-current="${isActive ? "page" : "false"}">
        ${escapeHtml(c.title)}
      </a>
    `;
  }).join("");
}

function roleMatches(t, cfg){
  if(!t || !cfg) return false;
  const role = (t.role || "").trim().toLowerCase();
  const roles = (cfg.roleMatch || []).map(r => String(r).trim().toLowerCase());
  return roles.includes(role);
}

function placeholderCard(name="Coming Soon", via="—"){
  const initial = (name || "?")[0].toUpperCase();
  return { name, via, avatarUrl: "", avatarText: initial };
}

function cardMedia(t){
  if(t.avatarUrl){
    return `<img src="${t.avatarUrl}" alt="${escapeHtml(t.name)}" loading="lazy">`;
  }
  return `<div style="width:100%;height:100%;display:grid;place-items:center;font-weight:900;font-size:28px;background:var(--card-hover);color:var(--text-muted);">${escapeHtml(t.avatarText || (t.name?.[0] ?? "?"))}</div>`;
}

function renderCategoryPage(){
  const catId = pickCategoryId();
  const cfg = getCategoryConfig(catId) || { id: "cat1", title: "CATEGORY 1", subtitle: "" };

  renderTabs(catId);

  const title = $("#trustedTitle");
  const desc = $("#trustedDesc");

  if(title) title.textContent = cfg.title;
  if(desc) desc.textContent = "Browse collaborations and projects within this category.";

  const trusted = window.TRUSTED || [];
  const matched = trusted.filter(t => roleMatches(t, cfg));

  const padded = [...matched];
  while(padded.length < 11) padded.push(placeholderCard("Coming Soon", "—"));

  const big = padded[0];
  const subs = padded.slice(1, 5);
  const bottoms = padded.slice(5, 11);

  const bigEl = $("#trustedBig");
  if(bigEl){
    bigEl.innerHTML = `
      <div class="media">${cardMedia(big)}</div>
      <div class="meta">
        <div class="meta-left">
          <div class="name">${escapeHtml(big.name)}</div>
          <div class="via">${escapeHtml(big.via || "—")}</div>
        </div>
        ${big.views ? `<div class="views">${escapeHtml(big.views)} Views</div>` : ``}
      </div>
    `;
  }

  const subEl = $("#trustedSub");
  if(subEl){
    subEl.innerHTML = subs.map(t => `
      <div class="client-card">
        <div class="media">${cardMedia(t)}</div>
        <div class="name">${escapeHtml(t.name)}</div>
        <div class="meta">
          <div class="via">${escapeHtml(t.via || "—")}</div>
          ${t.views ? `<div class="views">${escapeHtml(t.views)} Views</div>` : ``}
        </div>
      </div>
    `).join("");
  }

  const bottomEl = $("#trustedBottom");
  if(bottomEl){
    bottomEl.innerHTML = bottoms.map(t => `
      <div class="client-card">
        <div class="media">${cardMedia(t)}</div>
        <div class="name">${escapeHtml(t.name)}</div>
        <div class="meta">
          <div class="via">${escapeHtml(t.via || "—")}</div>
          ${t.views ? `<div class="views">${escapeHtml(t.views)} Views</div>` : ``}
        </div>
      </div>
    `).join("");
  }
}

document.addEventListener("DOMContentLoaded", renderCategoryPage);