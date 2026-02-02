const $ = (sel) => document.querySelector(sel);

function escapeHtml(str){
  return String(str ?? "").replace(/[&<>"']/g, function(m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
  });
}

function renderTrustedCategories(){
  const mainWrap = $("#trustedCatsMain");
  const moreWrap = $("#trustedCatsMore");
  const cats = window.TRUSTED_CATEGORIES || {};
  if(!mainWrap || !moreWrap || !cats.main) return;

  const cardHtml = (c, size="main") => {
    const img = c.image
      ? `<img src="${c.image}" alt="${escapeHtml(c.title)}" loading="lazy">`
      : `<span>${escapeHtml(c.title?.[0])}</span>`;

    const href = `trusted.html?cat=${encodeURIComponent(c.id)}`;
    
    return `
      <a class="cat-card ${size==="mini" ? "cat-card--mini" : ""}" href="${href}">
        <div class="cat-media">${img}</div>
        <div class="cat-title">${escapeHtml(c.title)}</div>
        <div class="cat-sub">${escapeHtml(c.subtitle || "")}</div>
      </a>
    `;
  };

  mainWrap.innerHTML = (cats.main || []).map(c => cardHtml(c, "main")).join("");
  moreWrap.innerHTML = (cats.more || []).map(c => cardHtml(c, "mini")).join("");
}

function renderProjects(){
  const grid = $("#portfolioGrid");
  if(!grid) return;
  
  const projects = (window.PROJECTS || []).slice(0, 5);
  
  if(projects.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:40px; color:var(--text-muted);">No projects found.</div>`;
    return;
  }

  grid.innerHTML = projects.map(p => {
    const hasLink = p.videoUrl && p.videoUrl.trim() !== "";
    const clickAction = hasLink ? `onclick="window.open('${p.videoUrl}', '_blank')"` : "";
    const linkClass = hasLink ? "has-link" : ""; 

    return `
    <article class="project-card-vertical ${linkClass}" ${clickAction}>
      <img src="${p.thumbnail || 'https://placehold.co/400x700/111/fff?text=No+Img'}" alt="${escapeHtml(p.title)}" loading="lazy">
      <div class="card-info">
        <div class="card-title">${escapeHtml(p.title)}</div>
        <div class="card-meta">
          <span>${escapeHtml(p.category)}</span>
          <span class="card-pill">
            ${p.stats?.[0]?.value || 'View'}
          </span>
        </div>
      </div>
    </article>
    `;
  }).join("");
}

function wireContactForm(){
  const form = document.querySelector("#contactForm");
  const statusPopup = document.querySelector("#formStatus");
  const statusText = document.querySelector("#statusText");
  
  if(!form || !statusPopup) return;

  form.addEventListener("submit", function(e) {
    e.preventDefault(); 
    
    const data = new FormData(form);
    const recipient = "email@example.com"; // CHANGE THIS TO YOUR EMAIL
    
    // Constructing the email body
    const body = `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nType: ${data.get("projectType")}\n\n${data.get("message")}`;
    const mailtoUrl = `mailto:${recipient}?subject=Project Inquiry&body=${encodeURIComponent(body)}`;
    
    // Attempt to open email client
    window.location.href = mailtoUrl;

    // Display custom Pop-Down with fallback email
    statusText.innerHTML = `Attempting to open email app. If it fails, please copy your message and contact: <strong>${recipient}</strong>`;
    statusPopup.classList.add("show");

    // Hide the notification after 10 seconds
    setTimeout(() => {
      statusPopup.classList.remove("show");
    }, 10000);
  });
}
window.addEventListener("DOMContentLoaded", () => {
  if($("#year")) $("#year").textContent = new Date().getFullYear();
  
  renderTrustedCategories();
  renderProjects();
  wireContactForm();
});