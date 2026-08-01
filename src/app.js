// ============================================================
//  PRESTIGE REALTY — Main App Logic
// ============================================================

let visibleCount = 6;
let activeFilter = "all";
let currentGalleryIndex = 0;
let currentGallery = [];

// ── Init ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  renderProperties();
  initFilterTabs();
  initNavbar();
  initMap();
  initEMI();
  calculateEMI();
});

// ── Navbar scroll effect ──────────────────────────────────────
function initNavbar() {
  const nav = document.getElementById("navbar");
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");

  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 60);
  });

  hamburger.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    hamburger.classList.toggle("active");
  });

  // Close nav on link click (mobile)
  navLinks.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      hamburger.classList.remove("active");
    });
  });
}

// ── Property Rendering ────────────────────────────────────────
function renderProperties(filter = "all") {
  const grid = document.getElementById("propertyGrid");
  const filtered = filter === "all"
    ? PROPERTIES
    : PROPERTIES.filter(p => p.type === filter);

  const visible = filtered.slice(0, visibleCount);
  grid.innerHTML = visible.map(p => createPropertyCard(p)).join("");

  // Animate in
  grid.querySelectorAll(".property-card").forEach((card, i) => {
    card.style.animationDelay = `${i * 0.08}s`;
    card.classList.add("fade-in");
  });
}

function createPropertyCard(p) {
  const specs = p.beds
    ? `<span>🛏 ${p.beds} Beds</span><span>🚿 ${p.baths} Baths</span><span>🅿 ${p.parking} Park</span>`
    : `<span>📐 ${p.size}</span>`;

  return `
    <div class="property-card card" onclick="openModal(${p.id})">
      <div class="card-image-wrap">
        <img src="${p.image}" alt="${p.title}" loading="lazy" />
        <div class="card-badge ${p.statusClass}">${p.status}</div>
        ${p.featured ? '<div class="featured-badge">⭐ Featured</div>' : ""}
        ${p.videoId ? `<button class="play-btn" onclick="event.stopPropagation(); openVideo('${p.videoId}')">▶</button>` : ""}
      </div>
      <div class="card-body">
        <div class="card-price">${p.priceLabel}</div>
        <h3 class="card-title">${p.title}</h3>
        <p class="card-location">📍 ${p.area}, ${p.location}</p>
        <div class="card-specs">${specs}</div>
        <div class="card-size">📐 ${p.size}</div>
        <div class="card-footer">
          <button class="btn btn-outline btn-sm">View Details</button>
          <a href="https://wa.me/919876543210?text=Hi%2C+I'm+interested+in+${encodeURIComponent(p.title)}"
             class="btn btn-wa btn-sm" target="_blank" onclick="event.stopPropagation()">
            💬 WhatsApp
          </a>
        </div>
      </div>
    </div>`;
}

// ── Filter Tabs ───────────────────────────────────────────────
function initFilterTabs() {
  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      activeFilter = tab.dataset.filter;
      visibleCount = 6;
      renderProperties(activeFilter);
    });
  });
}

// ── Hero Search ───────────────────────────────────────────────
function searchProperties() {
  const type = document.getElementById("filterType").value;
  const location = document.getElementById("filterLocation").value;
  const budget = document.getElementById("filterBudget").value;

  let results = PROPERTIES;
  if (type) results = results.filter(p => p.type === type);
  if (location) results = results.filter(p => p.location === location);
  if (budget) {
    const max = parseInt(budget) * 100000;
    const min = budget === "50" ? 0 : budget === "100" ? 5000000 : budget === "200" ? 10000000 : 20000000;
    results = results.filter(p => p.price >= min && p.price <= max);
  }

  document.getElementById("listings").scrollIntoView({ behavior: "smooth" });

  setTimeout(() => {
    const grid = document.getElementById("propertyGrid");
    if (results.length === 0) {
      grid.innerHTML = `<div class="no-results"><p>No properties found. <a href="#contact">Contact us</a> — we have off-market listings!</p></div>`;
    } else {
      grid.innerHTML = results.map(p => createPropertyCard(p)).join("");
    }
  }, 600);
}

// ── Load More ─────────────────────────────────────────────────
function loadMore() {
  visibleCount += 6;
  renderProperties(activeFilter);
}

// ── Property Modal ────────────────────────────────────────────
function openModal(id) {
  const p = PROPERTIES.find(x => x.id === id);
  if (!p) return;

  currentGallery = p.gallery;
  currentGalleryIndex = 0;

  document.getElementById("modalContent").innerHTML = `
    <div class="modal-gallery">
      <img src="${p.gallery[0]}" id="galleryMain" alt="${p.title}" />
      <div class="gallery-nav">
        <button onclick="galleryPrev()">‹</button>
        <div class="gallery-thumbs">
          ${p.gallery.map((img, i) => `<img src="${img}" onclick="galleryGoto(${i})" class="${i === 0 ? 'active' : ''}" />`).join("")}
        </div>
        <button onclick="galleryNext()">›</button>
      </div>
      ${p.videoId ? `<button class="btn btn-outline btn-sm mt-1" onclick="openVideo('${p.videoId}')">▶ Watch Video Tour</button>` : ""}
    </div>
    <div class="modal-details">
      <div class="modal-header">
        <div>
          <div class="card-badge ${p.statusClass} inline">${p.status}</div>
          <h2>${p.title}</h2>
          <p class="card-location">📍 ${p.area}, ${p.location}</p>
        </div>
        <div class="modal-price">${p.priceLabel}</div>
      </div>
      <p class="modal-desc">${p.description}</p>
      <div class="modal-specs-grid">
        ${p.beds ? `<div class="spec-item">🛏<span>${p.beds} Bedrooms</span></div>` : ""}
        ${p.baths ? `<div class="spec-item">🚿<span>${p.baths} Bathrooms</span></div>` : ""}
        ${p.parking ? `<div class="spec-item">🅿<span>${p.parking} Parking</span></div>` : ""}
        <div class="spec-item">📐<span>${p.size}</span></div>
      </div>
      <div class="amenities-wrap">
        <h4>Amenities</h4>
        <div class="amenities-grid">
          ${p.amenities.map(a => `<div class="amenity-tag">✓ ${a}</div>`).join("")}
        </div>
      </div>
      <div class="rera-info">📋 RERA: ${p.rera}</div>
      <div class="modal-agent">
        <div class="agent-avatar">${p.agent.split(" ").map(n => n[0]).join("")}</div>
        <div>
          <strong>${p.agent}</strong>
          <span>Property Consultant</span>
        </div>
        <div class="agent-actions">
          <a href="tel:${p.agentPhone}" class="btn btn-outline btn-sm">📞 Call</a>
          <a href="https://wa.me/${p.agentPhone.replace(/[^0-9]/g, "")}?text=Hi+${encodeURIComponent(p.agent)}%2C+I'm+interested+in+${encodeURIComponent(p.title)}"
             class="btn btn-wa btn-sm" target="_blank">💬 WhatsApp</a>
        </div>
      </div>
    </div>
  `;

  document.getElementById("modalOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  document.getElementById("modalOverlay").classList.remove("open");
  document.body.style.overflow = "";
}

function galleryPrev() {
  currentGalleryIndex = (currentGalleryIndex - 1 + currentGallery.length) % currentGallery.length;
  updateGallery();
}

function galleryNext() {
  currentGalleryIndex = (currentGalleryIndex + 1) % currentGallery.length;
  updateGallery();
}

function galleryGoto(index) {
  currentGalleryIndex = index;
  updateGallery();
}

function updateGallery() {
  document.getElementById("galleryMain").src = currentGallery[currentGalleryIndex];
  document.querySelectorAll(".gallery-thumbs img").forEach((img, i) => {
    img.classList.toggle("active", i === currentGalleryIndex);
  });
}

// ── Video Modal ───────────────────────────────────────────────
function openVideo(videoId) {
  document.getElementById("videoFrame").src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  document.getElementById("videoOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeVideo() {
  document.getElementById("videoFrame").src = "";
  document.getElementById("videoOverlay").classList.remove("open");
  document.body.style.overflow = "";
}

// ── EMI Calculator ────────────────────────────────────────────
function initEMI() {
  ["loanAmount", "interestRate", "loanTenure"].forEach(id => {
    document.getElementById(id).addEventListener("input", () => {
      const rangeMap = { loanAmount: "loanRange", interestRate: "interestRange", loanTenure: "tenureRange" };
      document.getElementById(rangeMap[id]).value = document.getElementById(id).value;
    });
  });
}

function syncRange(inputId, rangeId) {
  document.getElementById(inputId).value = document.getElementById(rangeId).value;
}

function calculateEMI() {
  const P = parseFloat(document.getElementById("loanAmount").value) || 5000000;
  const r = (parseFloat(document.getElementById("interestRate").value) || 8.5) / 12 / 100;
  const n = (parseInt(document.getElementById("loanTenure").value) || 20) * 12;

  if (P <= 0 || r <= 0 || n <= 0) return;

  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const total = emi * n;
  const interest = total - P;
  const principalPct = Math.round((P / total) * 100);

  document.getElementById("monthlyEmi").textContent = "₹" + formatIndian(Math.round(emi));
  document.getElementById("totalInterest").textContent = "₹" + formatIndian(Math.round(interest));
  document.getElementById("totalAmount").textContent = "₹" + formatIndian(Math.round(total));
  document.getElementById("principalBar").style.width = principalPct + "%";

  document.getElementById("emiResult").style.display = "block";
}

function formatIndian(n) {
  if (n >= 10000000) return (n / 10000000).toFixed(2) + " Cr";
  if (n >= 100000) return (n / 100000).toFixed(1) + " L";
  return n.toLocaleString("en-IN");
}

// ── Map (Leaflet — free, no API key) ─────────────────────────
function initMap() {
  const map = L.map("map").setView([13.122114833274143, 80.25134379544855], 14);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map);

  const icon = L.divIcon({
    html: `<div style="background:#C9A84C;color:#fff;padding:6px 12px;border-radius:20px;font-weight:600;font-size:13px;font-family:Inter,sans-serif;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.3)">⬡ JP Realty</div>`,
    className: "",
    iconAnchor: [60, 15]
  });

  L.marker([13.122114833274143, 80.25134379544855], { icon })
    .addTo(map)
    .bindPopup("<strong>JP Realty</strong><br/>No.679, E.H Road, S.A Colony, 8th street, Vyasarpadi<br/>Chennai - 600039")
    .openPopup();
}

// ── Contact Form ──────────────────────────────────────────────
async function submitForm(e) {
  e.preventDefault();
  const btn = e.target.querySelector("button[type=submit]");
  btn.textContent = "Sending...";
  btn.disabled = true;

  const data = {
    name: document.getElementById("fname").value,
    phone: document.getElementById("phone").value,
    email: document.getElementById("email").value,
    type: document.getElementById("propType").value,
    budget: document.getElementById("budget").value,
    message: document.getElementById("message").value,
  };

  const res = await fetch("https://formspree.io/f/mdavlwek", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  if (res.ok) {
    document.getElementById("formMsg").innerHTML = 
      `<div class="success-msg">✓ Enquiry sent! We'll call you within 2 hours.</div>`;
    e.target.reset();
  }
  btn.textContent = "Send Enquiry";
  btn.disabled = false;
}

  // Simulate sending (replace with actual API / EmailJS / FormSpree)
  setTimeout(() => {
    msg.innerHTML = `<div class="success-msg">✓ Enquiry sent! We'll call you within 2 hours.</div>`;
    e.target.reset();
    btn.textContent = "Send Enquiry";
    btn.disabled = false;
  }, 1500);


// ── Smooth scroll for anchor links ───────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", e => {
    const target = document.querySelector(a.getAttribute("href"));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    }
  });
});