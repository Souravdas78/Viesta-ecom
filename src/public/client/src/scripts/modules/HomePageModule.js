import {
  LoaderHTML,
  fallbackMessage,
  productCardHTML,
} from "../templates/template.js";
import { GetProductsByCategory } from "./ApiService.js";
import { getFormLocalStorage } from "./utility.js";

const INITIAL_SHOW_COUNT = 4; // Products shown before "Show More"

/**
 * Renders a list of products in a given section based on the specified category.
 * Initially shows INITIAL_SHOW_COUNT items, with a "Show More" button for the rest.
 */
async function renderProducts(sectionId, category, showMoreBtnId) {
  const section = document.getElementById(sectionId);
  const showMoreBtn = document.getElementById(showMoreBtnId);
  if (!section) return;
  section.innerHTML = LoaderHTML; // Show loader while fetching products.

  try {
    const fetchProducts = await GetProductsByCategory(category);

    if (fetchProducts.length > 0) {
      // Render only the first INITIAL_SHOW_COUNT products
      const initialProducts = fetchProducts.slice(0, INITIAL_SHOW_COUNT);
      const remainingProducts = fetchProducts.slice(INITIAL_SHOW_COUNT);

      section.innerHTML = initialProducts
        .map((product) =>
          productCardHTML(
            product._id,
            product.ondiscount,
            product.image,
            product.name,
            product.category,
            product.discountPrice,
            product.price
          )
        )
        .join("");

      // Show the "Show More" button only if there are remaining products
      if (showMoreBtn) {
        if (remainingProducts.length > 0) {
          showMoreBtn.style.display = "flex";
          showMoreBtn.textContent = `Show More (${remainingProducts.length} more)`;

          showMoreBtn.addEventListener("click", () => {
            // Append remaining products
            section.innerHTML += remainingProducts
              .map((product) =>
                productCardHTML(
                  product._id,
                  product.ondiscount,
                  product.image,
                  product.name,
                  product.category,
                  product.discountPrice,
                  product.price
                )
              )
              .join("");

            // Hide the button after showing all
            showMoreBtn.style.display = "none";
          });
        } else {
          showMoreBtn.style.display = "none";
        }
      }
    } else {
      section.innerHTML = fallbackMessage(
        "No Products available at the moment" || fetchProducts.message
      );
      if (showMoreBtn) showMoreBtn.style.display = "none";
    }
  } catch (error) {
    console.error("Error while fetching products:", error);
    section.innerHTML = fallbackMessage(
      "Something went wrong. Please try again later."
    );
    if (showMoreBtn) showMoreBtn.style.display = "none";
  }
}

// Renders the search results client-side
async function renderSearchResults(query) {
  const mainElement = document.querySelector(".main");
  if (!mainElement) return;

  // Render a clean search results section layout
  mainElement.innerHTML = `
    <div class="product__section" style="margin-top: 20px;">
      <h2 class="section__title">Search Results for "${query}"</h2>
      <div class="product__wrapper" id="search-results-container">
        ${LoaderHTML}
      </div>
    </div>
  `;

  const container = document.getElementById("search-results-container");

  try {
    // Fetch products from all categories to perform search
    const [arrivals, men, women, electronics, homeKitchen] = await Promise.all([
      GetProductsByCategory("new-arrivals").catch(() => []),
      GetProductsByCategory("men").catch(() => []),
      GetProductsByCategory("women").catch(() => []),
      GetProductsByCategory("electronics").catch(() => []),
      GetProductsByCategory("home-kitchen").catch(() => []),
    ]);

    // Merge and deduplicate products
    const allProducts = [...arrivals, ...men, ...women, ...electronics, ...homeKitchen];
    const uniqueProducts = [];
    const seenIds = new Set();
    for (const product of allProducts) {
      if (!seenIds.has(product._id)) {
        seenIds.add(product._id);
        uniqueProducts.push(product);
      }
    }

    // Filter products matching name, description, category
    const filtered = uniqueProducts.filter(product => {
      const matchText = (product.name + " " + product.description + " " + product.category + " Das E-Retail").toLowerCase();
      return matchText.includes(query.toLowerCase());
    });

    if (filtered.length > 0) {
      container.innerHTML = filtered
        .map(product => productCardHTML(
          product._id,
          product.ondiscount,
          product.image,
          product.name,
          product.category,
          product.discountPrice,
          product.price
        ))
        .join("");
    } else {
      container.innerHTML = fallbackMessage(`No products found matching "${query}". Try searching for 'smart watch', 'air fryer', 'laptop', or 'jeans'.`);
    }
  } catch (error) {
    console.error("Error performing client-side search:", error);
    container.innerHTML = fallbackMessage("An error occurred while searching. Please try again.");
  }
}

// Initializes the homepage by rendering products for specific sections
export function initializeHomePage() {
  // Toggle signin-banner visibility based on login status
  const storedUser = getFormLocalStorage();
  const signinBanner = document.getElementById("signin-banner");
  if (signinBanner) {
    if (storedUser && storedUser.userId) {
      signinBanner.style.display = "none";
    } else {
      signinBanner.style.display = "block";
    }
  }

  const urlParams = new URLSearchParams(window.location.search);
  const searchQuery = urlParams.get("search");

  if (searchQuery) {
    renderSearchResults(searchQuery);
  } else {
    if (document.getElementById("arrival-container")) {
      renderProducts("arrival-container", "new-arrivals", "arrival-show-more");
    }
    if (document.getElementById("electronics-container")) {
      renderProducts("electronics-container", "electronics", "electronics-show-more");
    }
    if (document.getElementById("menswear-container")) {
      renderProducts("menswear-container", "men", "menswear-show-more");
    }
    if (document.getElementById("womenwear-container")) {
      renderProducts("womenwear-container", "women", "womenwear-show-more");
    }
    if (document.getElementById("homekitchen-container")) {
      renderProducts("homekitchen-container", "home-kitchen", "homekitchen-show-more");
    }
  }
}
