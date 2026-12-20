"use strict";

// ===== Auth page: sign up / log in =====
const root = document.documentElement;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TITLES = { signup: "Sign up – Daunku", login: "Log in – Daunku" };
const forms = {
  signup: document.querySelector('[data-form="signup"]'),
  login: document.querySelector('[data-form="login"]'),
};

// Each rule returns true, or the error message to show.
const RULES = {
  signup: {
    name: (v) => v.trim().length >= 2 || "Enter your name",
    email: (v) => EMAIL_PATTERN.test(v.trim()) || "Enter a valid email",
    password: (v) => v.length >= 8 || "Use at least 8 characters",
    confirm: (v, form) =>
      v === form.elements.password.value || "Passwords don't match",
  },
  login: {
    email: (v) => EMAIL_PATTERN.test(v.trim()) || "Enter a valid email",
    password: (v) => v.length > 0 || "Enter your password",
  },
};

// ----- fields and feedback -----
function setFieldError(input, message) {
  const error = document.getElementById(input.getAttribute("aria-describedby"));
  if (error) error.textContent = message || "";
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function validateField(form, input) {
  const rule = RULES[form.dataset.form][input.name];
  const result = rule ? rule(input.value, form) : true;
  setFieldError(input, result === true ? "" : result);
  return result === true;
}

function clearFeedback(form) {
  form
    .querySelectorAll(".auth__input")
    .forEach((input) => setFieldError(input, ""));
  form.querySelector(".auth__status").textContent = "";
}

function resetPasswordToggles(form) {
  form.querySelectorAll("[data-toggle-password]").forEach((button) => {
    const input = button.closest(".auth__field").querySelector(".auth__input");
    input.type = "password";
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", "Show password");
  });
}

// ----- mode: the URL hash (#signup or #login) decides which form is shown -----
const modeFromHash = () => (location.hash === "#signup" ? "signup" : "login");
const canHover = window.matchMedia("(hover: hover)").matches;

function focusFirstField() {
  const form = forms[root.dataset.mode];
  form.querySelector(".auth__input").focus({ preventScroll: true });
}

function setMode(mode, { focus = true } = {}) {
  root.dataset.mode = mode;
  document.title = TITLES[mode];
  Object.entries(forms).forEach(([key, form]) => {
    form.inert = key !== mode;
    clearFeedback(form);
    resetPasswordToggles(form);
  });
  if (focus) focusFirstField();
}

// Links like <a href="#login"> change the hash, so Back and Forward work too.
window.addEventListener("hashchange", () => setMode(modeFromHash()));
// On load, only focus a field when there is a real pointer (no keyboard pop-up on phones).
setMode(modeFromHash(), { focus: canHover });

// ----- events -----
document.addEventListener("click", (e) => {
  const toggle = e.target.closest("[data-toggle-password]");
  if (toggle) {
    const input = toggle.closest(".auth__field").querySelector(".auth__input");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    toggle.setAttribute("aria-pressed", String(show));
    toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
    return;
  }

  const social = e.target.closest("[data-auth-social]");
  if (social) {
    forms[root.dataset.mode].querySelector(".auth__status").textContent =
      `${social.dataset.authSocial} sign-in isn't available yet.`;
  }
});

// Fix errors live, once a field has been flagged.
document.addEventListener("input", (e) => {
  const input = e.target.closest(".auth__input");
  if (!input) return;
  const form = input.form;
  if (input.getAttribute("aria-invalid") === "true") validateField(form, input);
  if (
    input.name === "password" &&
    form.elements.confirm?.getAttribute("aria-invalid") === "true"
  ) {
    validateField(form, form.elements.confirm);
  }
});

Object.values(forms).forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const inputs = [...form.querySelectorAll(".auth__input")];
    const results = inputs.map((input) => validateField(form, input));
    const firstInvalid = inputs[results.indexOf(false)];
    if (firstInvalid) return firstInvalid.focus();

    // Front-end only for now: nothing is sent or stored.
    // TODO: send the form data to the backend here.
    const isSignup = form.dataset.form === "signup";
    const name = isSignup ? form.elements.name.value.trim() : "";
    form.reset();
    resetPasswordToggles(form);
    form.querySelector(".auth__status").textContent = isSignup
      ? `Welcome to Daunku, ${name}!`
      : "Welcome back!";
  });
});
