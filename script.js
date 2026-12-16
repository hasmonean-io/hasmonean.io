// Sends the signup form to MailerLite without leaving the page.
const form = document.querySelector("#signup-form");
const success = document.querySelector("#signup-success");
const error = document.querySelector("#signup-error");
const email = form.querySelector("input[type=email]");
const button = form.querySelector("button");

function showError(message) {
  error.textContent = message;
  error.hidden = !message;
}

email.addEventListener("input", () => {
  email.removeAttribute("aria-invalid");
  showError("");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showError("");
  button.disabled = true;

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
    });
    const result = await response.json();

    if (result.success) {
      form.hidden = true;
      success.hidden = false;
      success.focus();
      return;
    }

    const emailError = result.errors?.fields?.email?.[0];
    if (emailError) email.setAttribute("aria-invalid", "true");
    showError(emailError ?? "Something went wrong. Please try again.");
  } catch {
    showError("Something went wrong. Please try again.");
  } finally {
    button.disabled = false;
  }
});
