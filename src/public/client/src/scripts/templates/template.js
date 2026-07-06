import { calculateDiscount, fallbackImageElement } from "../modules/utility.js";

export const LoaderHTML = `<div class="loader__container "><span class="loader"></span></div>`;

export function fallbackMessage(message) {
  return `<div class="loader__container">
      <p class="container__message">${message}</p>
    </div>`;
}

function getMockRating(productId) {
  if (!productId) return "4.2";
  const code = productId.charCodeAt(productId.length - 1) || 5;
  const rating = ((code % 10) / 10) * 1.2 + 3.8; // between 3.8 and 5.0
  return rating.toFixed(1);
}

function getMockRatingCount(productId) {
  if (!productId) return "124";
  const code = productId.charCodeAt(productId.length - 2) || 10;
  return (code % 80) * 12 + 45; // between 45 and 1000+
}

function getMockStarsHtml(rating) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;
  let starsHtml = "";
  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      starsHtml += '<i class="ri-star-fill"></i>';
    } else if (i === fullStars && hasHalf) {
      starsHtml += '<i class="ri-star-half-fill"></i>';
    } else {
      starsHtml += '<i class="ri-star-line"></i>';
    }
  }
  return starsHtml;
}

function formatAmazonPrice(price) {
  const parts = price.toFixed(2).split(".");
  return `
    <span class="amazon-price">
      <span class="amazon-price-symbol">$</span>
      <span class="amazon-price-whole">${parts[0]}</span>
      <span class="amazon-price-fraction">${parts[1]}</span>
    </span>
  `;
}

/**
 * Generates a product card as an HTML string.
 */
export function productCardHTML(
  productId,
  discount = false,
  productImage,
  productName = "Unknown",
  category = "Unknown",
  discountPrice = 0,
  price = 0
) {
  const rating = getMockRating(productId);
  const count = getMockRatingCount(productId);
  const starsHtml = getMockStarsHtml(rating);
  const displayPrice = discount ? discountPrice : price;
  const originalPriceStr = discount ? `$${price}` : "";
  const discountPercentStr = discount ? `-${calculateDiscount(price, discountPrice)}%` : "";

  return `
  <div class="product__card" data-discount="${discount}">
    <a href="product-detail.html?productId=${productId}" class="product_detail-link">
      <div class="product_image-holder">
        ${fallbackImageElement(productImage, productName)}
      </div>
      <div class="product__meta">
        <h6 class="product__name">${productName}</h6>
        <span class="product__category">${category}</span>
        <span class="product__seller" style="font-size: 0.75rem; color: #565959; margin-top: 2px;">Sold by: <strong style="color: #333;">Das E-Retail</strong></span>
        
        <div class="rating__container">
          <span class="rating__stars">${starsHtml}</span>
          <span class="rating__count">${count}</span>
        </div>
      </div>
      
      <div class="product__data">
        <div class="product__value">
          ${discount ? `<span class="product_discount-percent">${discountPercentStr}</span>` : ""}
          ${formatAmazonPrice(displayPrice)}
        </div>
        ${discount ? `<span class="product__price">${originalPriceStr}</span>` : ""}
        <div class="prime-badge"></div>
        <span class="delivery-tag">Get it by <span>Tomorrow</span></span>
      </div>
    </a>
  </div>
  `;
}

/**
 * Generates the HTML structure for the product details section.
 */
export function productDetailHTML(
  productId,
  discount = false,
  productImage,
  productName = "Unknown",
  productDescription = "No description available.",
  productsSizes = [],
  discountPrice = 0,
  price = 0,
  availableStock = 0
) {
  const rating = getMockRating(productId);
  const count = getMockRatingCount(productId);
  const starsHtml = getMockStarsHtml(rating);
  const displayPrice = discount ? discountPrice : price;

  // Build quantity select options
  let quantitySelectHtml = "";
  if (availableStock > 0) {
    quantitySelectHtml = `
      <div class="buybox-quantity-row">
        <label for="qty-select">Qty:</label>
        <select id="qty-input" class="buybox-quantity-select">
          ${Array.from({ length: Math.min(availableStock, 10) }, (_, i) => i + 1)
            .map(num => `<option value="${num}">${num}</option>`)
            .join("")}
        </select>
      </div>
    `;
  }

  // Stock status text & class
  let stockText = "Out of Stock";
  let stockClass = "outofstock";
  if (availableStock > 3) {
    stockText = "In Stock";
    stockClass = "instock";
  } else if (availableStock > 0) {
    stockText = `Only ${availableStock} left in stock - order soon.`;
    stockClass = "lowstock";
  }

  return `
  <div class="product_detail-card" data-discount="${discount}">
    <!-- Column 1: Product Image -->
    <div class="product_detail-image">
      ${fallbackImageElement(productImage, productName)}
    </div>

    <!-- Column 2: Product Summary -->
    <div class="product_detail-data">
      <div class="product_detail-summary">
        <h2 class="product_detail-name">${productName}</h2>
        
        <div class="product_detail-rating">
          <span>Brand: <strong style="color: var(--text-blue); cursor: pointer;">Das E-Retail</strong></span>
          <span style="color: #ccc; margin-inline: 6px;">|</span>
          <span class="stars">${starsHtml}</span>
          <span class="count">${rating} out of 5 stars (${count} ratings)</span>
        </div>
        
        <hr />

        <div class="product_detail-value">
          <div class="detail_buy-value">
            ${discount ? `<span class="product_detail-discount">-${calculateDiscount(price, discountPrice)}%</span>` : ""}
            ${formatAmazonPrice(displayPrice)}
          </div>
          ${discount ? `<span class="product_detail-price">List Price: $${price}</span>` : ""}
          <div class="prime-badge" style="margin-top: 4px;"></div>
        </div>

        <p class="product_detail-description">
          ${productDescription}
        </p>
      </div>

      <hr />

      <!-- Choose Size -->
      <div class="product_choose-size">
        <h6>Size:</h6>
        <div class="product__sizes">
          ${productsSizes
            .map(
              (size, index) =>
                `<div>
                  <input
                    type="radio"
                    title="size"
                    name="size"
                    class="radio__input"
                    value="${size}"
                    id="${size}"
                    ${index === 0 ? "checked" : ""}
                  />
                  <label for="${size}" class="radio__label">
                    ${size}
                  </label>
                </div>`
            )
            .join("")}
        </div>
      </div>
    </div>

    <!-- Column 3: Buy Box -->
    <div class="product_detail-buybox">
      <div class="buybox-price-block">
        <div class="buybox-price-row">
          ${formatAmazonPrice(displayPrice)}
        </div>
        <div class="prime-badge" style="margin-top: 4px; margin-bottom: 4px;"></div>
        <span class="buybox-delivery">FREE delivery <span>Tomorrow</span>. Order within 12 hrs 3 mins</span>
      </div>

      <hr style="margin: 0.5rem 0;" />

      <div class="buybox-stock ${stockClass}">
        ${stockText}
      </div>

      ${quantitySelectHtml}

      <div class="buybox-actions">
        ${availableStock > 0 ? `
          <button
            class="buybox-add-cart"
            id="add-to-cart-btn"
            onclick="handleAddToCart('${productId}')"
          >
            Add to Cart
          </button>
          <button
            class="buybox-buy-now"
            onclick="handleBuyNow('${productId}')"
          >
            Buy Now
          </button>
        ` : `
          <button class="buybox-add-cart" disabled>Out of Stock</button>
        `}
      </div>

      <div class="buybox-info-row">
        <i class="ri-lock-line"></i>
        <span>Secure transaction</span>
      </div>
      <div class="buybox-info-row" style="margin-top: 0;">
        <i class="ri-truck-line"></i>
        <span>Ships from: <strong style="color: #111;">Vestia Dropship</strong></span>
      </div>
      <div class="buybox-info-row" style="margin-top: 0;">
        <i class="ri-store-2-line"></i>
        <span>Sold by: <strong style="color: var(--text-blue); cursor: pointer;">Das E-Retail</strong></span>
      </div>
    </div>
  </div>
  `;
}

/**
 * Generates the HTML structure for displaying an individual order item in the cart.
 */
export function orderItemHTML(
  productId,
  discount = false,
  productImage,
  productName = "Unknown",
  category = "Unknown",
  discountPrice = 0,
  price = 0,
  productSelectedSize = "M",
  productSelectedQty = 1
) {
  return `
  <div class="order__item" data-discount="${discount}">
    <!-- Column 1: Image -->
    <div class="order_item-image">
      ${fallbackImageElement(productImage, productName)}
    </div>
    
    <!-- Column 2: Content Details -->
    <div class="order_item-summary">
      <a href="product-detail.html?productId=${productId}" class="order_item-name">
        ${productName}
      </a>
      <span class="order_item-category">Category: ${category}</span>
      <span class="order_item-seller" style="font-size: 0.75rem; color: #565959; margin-top: 2px; display: block;">Sold by: <strong style="color: #333;">Das E-Retail</strong></span>
      <span class="order_item-stock" style="margin-top: 2px; display: block;">In Stock</span>
      <span class="order_item-size">Size: <span>${productSelectedSize}</span></span>
      
      <!-- Actions Row -->
      <div class="order_item-actions-row">
        <span>Qty:</span>
        <select class="order_item-qty-select" onchange="handleQtyChange('${productId}', this.value)">
          ${Array.from({ length: 10 }, (_, i) => i + 1)
            .map(num => `<option value="${num}" ${num === productSelectedQty ? "selected" : ""}>${num}</option>`)
            .join("")}
        </select>
        <span class="order_item-action-separator">|</span>
        <span class="order_item-action-link" onclick="handleRemoveCartItem('${productId}')">Delete</span>
        <span class="order_item-action-separator">|</span>
        <span class="order_item-action-link">Save for later</span>
      </div>
    </div>

    <!-- Column 3: Price -->
    <div class="order_item-price-block">
      <span class="order_item-disPrice">$${discountPrice}</span>
      <span class="order_item-price">$${price}</span>
    </div>
  </div>
  `;
}
