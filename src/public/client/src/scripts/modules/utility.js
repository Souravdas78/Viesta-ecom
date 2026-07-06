/* ======= COMMON REUSABLE UTILITY FUNCTIONS =============*/
const APP_STORAGE_KEY = "userCredential";

/**
 * Handle the back button navigation.
 * Navigates back to the previous page in browser history.
 */
export function navigateBack() {
  document.querySelectorAll(".back__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (history.length > 1) {
        history.back();
      } else {
        window.Location.href = "/";
      }
    });
  });
}

/**
 * Save a value to localStorage with a specific key.
 *  key    {string}  - The localStorage key.
 *  value  {any}     - The value to store (automatically stringified).
 */

export function saveToLocalStorage(value) {
  try {
    localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(value));
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
    showToast("Failed to save data. Please try again later.", "error");
  }
}

/**
 *  Retrieve a value from localStorage by key.
 *  key    {string}  - The localStorage key.
 *  value  {any}     - The parsed value from localStorage, or null if not found.
 */

export function getFormLocalStorage() {
  try {
    const value = localStorage.getItem(APP_STORAGE_KEY);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error("Failed to retrieve from localStorage:", error);
    showToast("Failed to retrieve data. Please try again later.", "error");
    return null;
  }
}

/**
 * Creates an image element with fallback behavior.
 * If `src` is not provided or the image fails to load, a default placeholder is shown.
 */

export function fallbackImageElement(src, alt) {
  const placeholderSVG = `
    <div class="no_product-image">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="80" height="80">
        <rect width="100" height="100" rx="8" fill="#f0f0f0"/>
        <path d="M30 65 L45 45 L55 58 L65 45 L75 65 Z" fill="#c8c8c8"/>
        <circle cx="38" cy="38" r="7" fill="#c8c8c8"/>
      </svg>
      <span>No Image</span>
    </div>`;

  if (!src) {
    return placeholderSVG;
  } else {
    return `<img src="${src}" 
         alt="${alt}"
        class="product__image" 
        onerror="this.onerror=null;this.parentElement.innerHTML='<div class=\'no_product-image\'><svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\' width=\'80\' height=\'80\'><rect width=\'100\' height=\'100\' rx=\'8\' fill=\'%23f0f0f0\'/><path d=\'M30 65 L45 45 L55 58 L65 45 L75 65 Z\' fill=\'%23c8c8c8\'/><circle cx=\'38\' cy=\'38\' r=\'7\' fill=\'%23c8c8c8\'/></svg><span>No Image</span></div>'"/>`;
  }
}

/**
 * Calculates the discount percentage between the original price and the discounted price.
 * actualPrice    {number}  -  The original price of the product.
 * discountPrice  {number}  -  The discounted price of the product.
 * Return         {number}  -  Discount percentage rounded to the nearest whole number.
 */

export function calculateDiscount(actualPrice, discountPrice) {
  const discount = actualPrice
    ? Math.round(((actualPrice - discountPrice) / actualPrice) * 100)
    : 0;

  return discount;
}

export function fixDecimalCurrency(number) {
  return `$${number.toFixed(2)}`;
}

export function showToast(message, type = "success") {
  const existing = document.querySelector(".custom-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.className = `custom-toast ${type}`;
  
  let icon = '<i class="ri-information-line"></i>';
  if (type === "success") {
    icon = '<i class="ri-checkbox-circle-line" style="color: #007600;"></i>';
  } else if (type === "error") {
    icon = '<i class="ri-error-warning-line" style="color: #cc0c39;"></i>';
  } else if (type === "warning") {
    icon = '<i class="ri-alert-line" style="color: #ffa41c;"></i>';
  }

  toast.innerHTML = `${icon} <span>${message}</span>`;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add("show"), 10);

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

if (typeof window !== "undefined") {
  window.showToast = showToast;
}
