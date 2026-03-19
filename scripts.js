/* ========== GLOBALS ========== */
const STORAGE_KEY = "maincrafts_contacts";
let revealObserver;

/* ========== INIT ========== */
document.addEventListener("DOMContentLoaded", () => {
  initRevealObserver();

  const submissionList = document.getElementById("submissionList");
  if (submissionList) {
    setupSubmissionsPage(submissionList);
  }
});

/* ========== REVEAL ANIMATIONS ========== */
function initRevealObserver() {
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  observeRevealElements(document);
}

function observeRevealElements(root) {
  const revealEls = root.querySelectorAll(".reveal:not(.reveal-bound)");
  revealEls.forEach((el) => {
    el.classList.add("reveal-bound");
    revealObserver.observe(el);
  });
}

/* ========== CONTACT FORM ========== */
function validateForm(e) {
  if (e) e.preventDefault();

  const form = document.forms["contactForm"];
  if (!form) return false;

  const nameInput = form["name"];
  const emailInput = form["email"];
  const messageInput = form["message"];

  [nameInput, emailInput, messageInput].forEach(clearError);

  let valid = true;

  if (nameInput.value.trim() === "") {
    showError(nameInput, "Name is required.");
    valid = false;
  } else {
    showSuccess(nameInput);
  }

  const emailValue = emailInput.value.trim();
  if (emailValue === "") {
    showError(emailInput, "Email is required.");
    valid = false;
  } else if (!isValidEmail(emailValue)) {
    showError(emailInput, "Please enter a valid email address.");
    valid = false;
  } else {
    showSuccess(emailInput);
  }

  if (messageInput.value.trim() === "") {
    showError(messageInput, "Please enter a message.");
    valid = false;
  } else {
    showSuccess(messageInput);
  }

  if (!valid) return false;

  const newSubmission = {
    name: nameInput.value.trim(),
    email: emailValue,
    message: messageInput.value.trim(),
    time: new Date().toLocaleString()
  };

  const submissions = getStoredSubmissions();
  submissions.push(newSubmission);
  saveSubmissions(submissions);

  const toast = document.getElementById("toast");
  if (toast) {
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3500);
  }

  form.reset();
  [nameInput, emailInput, messageInput].forEach(clearError);
  return false;
}

/* Helpers */
function showError(input, msg) {
  input.classList.add("error");
  input.classList.remove("success");
  const errEl = input.parentElement.querySelector(".error-msg");
  if (errEl) {
    errEl.textContent = msg;
    errEl.classList.add("show");
  }
}

function showSuccess(input) {
  input.classList.remove("error");
  input.classList.add("success");
  const errEl = input.parentElement.querySelector(".error-msg");
  if (errEl) errEl.classList.remove("show");
}

function clearError(input) {
  input.classList.remove("error", "success");
  const errEl = input.parentElement.querySelector(".error-msg");
  if (errEl) errEl.classList.remove("show");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ========== LOCALSTORAGE UTILITIES ========== */
function getStoredSubmissions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (err) {
    console.warn("Unable to read submissions:", err);
    return [];
  }
}

function saveSubmissions(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/* ========== SUBMISSIONS PAGE ========== */
function setupSubmissionsPage(listElement) {
  renderSubmissions();

  const clearBtn = document.getElementById("clearAllBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", handleClearAll);
  }

  listElement.addEventListener("click", (event) => {
    const deleteButton = event.target.closest("[data-delete-index]");
    if (!deleteButton) return;

    const index = Number(deleteButton.dataset.deleteIndex);
    if (Number.isInteger(index)) {
      deleteSubmission(index);
    }
  });
}

function renderSubmissions() {
  const list = document.getElementById("submissionList");
  const countEl = document.getElementById("submissionCount");
  if (!list) return;

  const submissions = getStoredSubmissions();
  list.innerHTML = "";

  if (submissions.length === 0) {
    if (countEl) countEl.textContent = "";
    list.innerHTML = `
      <div class="empty-state reveal">
        <i class="fa-solid fa-inbox"></i>
        <h3>No submissions yet</h3>
        <p>Use the <a href="contact.html">contact form</a> to create your first entry.</p>
      </div>
    `;
    observeRevealElements(list);
    return;
  }

  if (countEl) {
    countEl.textContent = `Showing ${submissions.length} submission${submissions.length === 1 ? "" : "s"}`;
  }

  for (let i = submissions.length - 1; i >= 0; i -= 1) {
    const entry = submissions[i];
    const card = document.createElement("div");
    card.className = "submission-card reveal";

    card.innerHTML = `
      <div class="submission-card-top">
        <div class="submission-avatar">${escapeHTML(entry.name.charAt(0).toUpperCase())}</div>
        <div class="submission-identity">
          <h3>${escapeHTML(entry.name)}</h3>
          <p class="submission-email"><i class="fa-solid fa-envelope"></i> ${escapeHTML(entry.email)}</p>
        </div>
      </div>

      <p class="submission-message">${escapeHTML(entry.message)}</p>

      <div class="submission-card-footer">
        <small><i class="fa-regular fa-clock"></i> ${escapeHTML(entry.time)}</small>
        <button class="delete-btn" data-delete-index="${i}">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </div>
    `;

    list.appendChild(card);
  }

  observeRevealElements(list);
}

function deleteSubmission(index) {
  const submissions = getStoredSubmissions();
  submissions.splice(index, 1);
  saveSubmissions(submissions);
  renderSubmissions();
}

function handleClearAll() {
  if (confirm("Delete all submissions? This cannot be undone.")) {
    localStorage.removeItem(STORAGE_KEY);
    renderSubmissions();
  }
}

function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}