import { RegisterUser } from "../modules/ApiService.js";
import { getFormLocalStorage, saveToLocalStorage } from "../modules/utility.js";

// Validate email format
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Register Dialog
 * Handles the display, validation, and interaction logic for the register.
 */

export function handleRegisterDialog() {
  const dialog = document.getElementById("register-dialog");
  const openDialogBtn = document.getElementById("register_open-btn");
  const closeDialogBtn = document.getElementById("close-dialog");
  const emailInput = document.getElementById("register-input");
  const registerActionBtn = document.getElementById("register-btn");
  const userIcon = document.getElementById("user-Icon");
  const noRegister = document.getElementById("register-In");

  if (!dialog || !openDialogBtn || !closeDialogBtn || !emailInput || !registerActionBtn) {
    console.warn("[Register Dialog] : Elements missing from DOM. Skipping registration setup.");
    return;
  }

  // Open the dialog and prevent page scrolling
  function openDialog() {
    dialog.showModal();
    document.body.style.overflow = "hidden";
    emailInput.focus();
  }
  // Close the dialog and restore page scrolling
  function closeDialog() {
    dialog.close();
    document.body.style.overflow = "auto";
  }

  // Initialize the UI based on whether the user is already registered
  function initialFormUi() {
    const storedUser = getFormLocalStorage();

    if (storedUser) {
      // User is registered
      if (userIcon) userIcon.classList.remove("hide__element");
      if (noRegister) {
        noRegister.innerText = `Hello, ${storedUser.email.split("@")[0]}`;
      }
      emailInput.value = storedUser.email; // show email by which user is register
      registerActionBtn.disabled = true;
      emailInput.readOnly = true;
    } else {
      // User is not registered
      if (userIcon) userIcon.classList.add("hide__element");
      if (noRegister) {
        noRegister.innerText = "Hello, Sign in";
      }
      registerActionBtn.disabled = false;
      emailInput.readOnly = false;
    }
  }

  // Handle form submission on register button click
  async function handleRegister(event) {
    event.preventDefault(); // Prevent form from reloading the page
    const email = emailInput.value.trim();

    // Validate Email
    if (!email) {
      showToast("Email address is required.", "warning");
      return;
    }
    if (!isValidEmail(email)) {
      showToast("Please enter a valid email address.", "warning");
      return;
    }

    try {
      // Disable the button to prevent duplicate submissions
      registerActionBtn.disabled = true;

      const registerResponse = await RegisterUser(email);

      if (registerResponse.userId) {
        // Save user data
        saveToLocalStorage({
          userId: registerResponse.userId,
          email,
        });
        closeDialog();
        initialFormUi();

        showToast(registerResponse.message || "Registration successful!", "success");
      } else {
        showToast(registerResponse.error || "Registration failed. Please try again.", "error");
      }
    } catch (error) {
      console.error("Error during registration:", error);
      showToast("An error occurred. Please try again later.", "error");
    } finally {
      registerActionBtn.disabled = false;
    }
  }

  // Event Listeners
  openDialogBtn.addEventListener("click", openDialog);
  closeDialogBtn.addEventListener("click", closeDialog);
  const form = dialog.querySelector("form");
  if (form) {
    form.addEventListener("submit", handleRegister);
  } else {
    registerActionBtn.addEventListener("click", handleRegister);
  }

  // Initialize UI state on load
  initialFormUi();
}
