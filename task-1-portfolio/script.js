// 1. Dark / Light Theme Toggle with localStorage persistence
const themeToggle = document.getElementById("themeToggle");
const htmlEl = document.documentElement;

const savedTheme = localStorage.getItem("portfolio-theme") || "dark";
htmlEl.setAttribute("data-theme", savedTheme);
themeToggle.textContent = savedTheme === "dark" ? "☀️" : "🌙";

themeToggle.addEventListener("click", () => {
  const current = htmlEl.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  htmlEl.setAttribute("data-theme", next);
  localStorage.setItem("portfolio-theme", next);
  themeToggle.textContent = next === "dark" ? "☀️" : "🌙";
});

// 2. Mobile Hamburger Menu
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// 3. Project Details Modal Popup
const modal = document.getElementById("projectModal");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalTags = document.getElementById("modalTags");
const modalHighlights = document.getElementById("modalHighlights");
const closeModal = document.getElementById("closeModal");

function openProjectModal(cardBtn) {
  modalTitle.textContent = cardBtn.dataset.title || "Project Details";
  modalDesc.textContent = cardBtn.dataset.desc || "";
  modalHighlights.textContent = cardBtn.dataset.highlights || "";

  const card = cardBtn.closest(".project-card");
  const tagItems = card ? Array.from(card.querySelectorAll(".tags span")) : [];
  modalTags.innerHTML = "";
  tagItems.forEach((tag) => {
    const chip = document.createElement("span");
    chip.textContent = tag.textContent;
    modalTags.appendChild(chip);
  });

  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
}

function closeProjectModal() {
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".open-modal").forEach((btn) => {
  btn.addEventListener("click", () => openProjectModal(btn));
});

closeModal.addEventListener("click", closeProjectModal);

modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    closeProjectModal();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("active")) {
    closeProjectModal();
  }
});