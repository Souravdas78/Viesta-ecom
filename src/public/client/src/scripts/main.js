// ========= MAIN ENTRY POINT FOR THE APP =============
import { handleRegisterDialog } from "./components/dialogModule.js";
import { loadUserCart } from "./modules/CartModule.js";
import { initializeHomePage } from "./modules/HomePageModule.js";
import {
  initializeProductDetails,
  updateCartCount,
} from "./modules/ProductModule.js";
import { navigateBack } from "./modules/utility.js";

// Determines the current page based on the URL path.
function getCurrentPage() {
  const path = window.location.pathname;

  if (path === "/" || path.includes("index.html")) {
    return "home";
  } else if (path.includes("product-detail.html")) {
    return "product-details";
  } else if (path.includes("cart.html")) {
    return "cart";
  }

  return "unknown"; // Fallback for unknown paths
}

function setupSearch() {
  const searchInput = document.querySelector(".nav__search-input");
  const searchBtn = document.querySelector(".nav__search-btn");

  if (searchInput && searchBtn) {
    const performSearch = () => {
      const query = searchInput.value.trim();
      if (query) {
        window.location.href = `index.html?search=${encodeURIComponent(query)}`;
      }
    };

    searchBtn.addEventListener("click", performSearch);
    searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        performSearch();
      }
    });

    // Populate search input if query exists in URL
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get("search");
    if (searchQuery) {
      searchInput.value = searchQuery;
    }
  }
}

function setupCarousel() {
  const slides = document.querySelectorAll(".carousel__slide");
  const dots = document.querySelectorAll(".carousel__dots .dot");
  if (!slides.length || !dots.length) return;

  let currentSlide = 0;
  let intervalId = null;

  function goToSlide(index) {
    slides[currentSlide].classList.remove("active");
    dots[currentSlide].classList.remove("active");
    currentSlide = index;
    slides[currentSlide].classList.add("active");
    dots[currentSlide].classList.add("active");
  }

  function nextSlide() {
    const next = (currentSlide + 1) % slides.length;
    goToSlide(next);
  }

  function startAutoplay() {
    stopAutoplay();
    intervalId = setInterval(nextSlide, 5000);
  }

  function stopAutoplay() {
    if (intervalId) clearInterval(intervalId);
  }

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      goToSlide(index);
      startAutoplay();
    });
  });

  startAutoplay();
}

function initializeApp() {
  navigateBack();
  handleRegisterDialog();
  updateCartCount();
  setupSearch();

  const currentPage = getCurrentPage();

  switch (currentPage) {
    case "home":
      initializeHomePage();
      setupCarousel();
      break;
    case "product-details":
      initializeProductDetails();
      break;
    case "cart":
      loadUserCart();
      break;
    default:
      console.warn(
        `No specific initialization defined for page: ${currentPage}`
      );
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initializeApp();
});
