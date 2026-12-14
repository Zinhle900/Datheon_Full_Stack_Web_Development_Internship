
const API_URL = "https://fakestoreapi.com/products";

const TAX_RATE = 0.08;
const SHIPPING_FEE = 10;
const FREE_SHIPPING_LIMIT = 100;

let products = [];
let cart = JSON.parse(localStorage.getItem("datheonCart")) || [];
let activeCategory = "all";
let searchTerm = "";

const productGrid = document.getElementById("productGrid");
const statusMessage = document.getElementById("statusMessage");
const resultCount = document.getElementById("resultCount");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");
const sortSelect = document.getElementById("sortSelect");

const cartDrawer = document.getElementById("cartDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const cartItemsContainer = document.getElementById("cartItems");

const cartCount = document.getElementById("cartCount");
const drawerItemCount = document.getElementById("drawerItemCount");

let toastTimer;

/* CURRENCY FORMATTING */

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);
}

/* SAVE CART TO LOCAL STORAGE */

function saveCart() {
    localStorage.setItem("datheonCart", JSON.stringify(cart));
}

/* DISPLAY NOTIFICATION */

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

/* CATEGORY LABELS */

function getCategoryLabel(category) {
    const categories = {
        "electronics": "Electronics",
        "jewelery": "Jewelry",
        "men's clothing": "Men's Clothing",
        "women's clothing": "Women's Clothing"
    };

    return categories[category] || category;
}

/* FETCH PRODUCTS FROM API */

async function fetchProducts() {
    statusMessage.hidden = false;
    statusMessage.classList.remove("error");
    statusMessage.textContent = "Loading products...";

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to retrieve products.");
        }

        products = await response.json();

        renderProducts();

    } catch (error) {
        console.error("Error fetching products:", error);

        statusMessage.hidden = false;
        statusMessage.classList.add("error");
        statusMessage.textContent =
            "Unable to load products. Please check your internet connection and try again.";

        resultCount.textContent = "Products unavailable";
    }
}

/* FILTER AND SORT PRODUCTS */

function getVisibleProducts() {
    let filteredProducts = [...products];

    if (activeCategory !== "all") {
        filteredProducts = filteredProducts.filter(product =>
            product.category === activeCategory
        );
    }

    if (searchTerm) {
        filteredProducts = filteredProducts.filter(product =>
            product.title.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm)
        );
    }

    if (sortSelect.value === "price-low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }

    if (sortSelect.value === "price-high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    if (sortSelect.value === "rating") {
        filteredProducts.sort((a, b) => b.rating.rate - a.rating.rate);
    }

    return filteredProducts;
}

/* DISPLAY PRODUCTS */

function renderProducts() {
    const visibleProducts = getVisibleProducts();

    statusMessage.hidden = true;

    resultCount.textContent =
        `${visibleProducts.length} products found`;

    if (visibleProducts.length === 0) {
        productGrid.innerHTML = `
            <div class="no-results">
                <h3>No products found</h3>
                <p>Try another search or category.</p>
            </div>
        `;
        return;
    }

    productGrid.innerHTML = visibleProducts.map(product => `
        <article class="product-card">

            <div class="product-image-wrap">
                <span class="product-badge">
                    ${product.rating.rate >= 4.5 ? "Top Rated" : "Popular"}
                </span>

                <img
                    class="product-image"
                    src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.title)}"
                    loading="lazy"
                >
            </div>

            <div class="product-info">

                <p class="product-category">
                    ${getCategoryLabel(product.category)}
                </p>

                <h3 class="product-title">
                    ${escapeHTML(product.title)}
                </h3>

                <p class="product-rating">
                    ★ ${Number(product.rating.rate).toFixed(1)}
                    <span>(${product.rating.count} reviews)</span>
                </p>

                <div class="product-bottom">
                    <span class="product-price">
                        ${formatCurrency(product.price)}
                    </span>

                    <button
                        class="add-btn"
                        data-add="${product.id}"
                        type="button">
                        Add to Cart
                    </button>
                </div>

            </div>
        </article>
    `).join("");
}

/* ESCAPE HTML */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

/* ADD PRODUCT TO CART */

function addToCart(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    saveCart();
    renderCart();

    showToast("Product added to cart!");
}

/* UPDATE PRODUCT QUANTITY */

function changeQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
    }

    saveCart();
    renderCart();
}

/* REMOVE PRODUCT FROM CART */

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);

    saveCart();
    renderCart();

    showToast("Product removed from cart.");
}

/* CALCULATE CART TOTALS */

function calculateTotals() {
    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const tax = subtotal * TAX_RATE;

    const shipping =
        subtotal === 0 || subtotal >= FREE_SHIPPING_LIMIT
            ? 0
            : SHIPPING_FEE;

    const total = subtotal + tax + shipping;

    return {
        subtotal,
        tax,
        shipping,
        total
    };
}

/* DISPLAY SHOPPING CART */

function renderCart() {
    const itemCount = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    cartCount.textContent = itemCount;
    drawerItemCount.textContent = `${itemCount} items`;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty.</h3>
                <p>Add products to start shopping.</p>
            </div>
        `;
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <article class="cart-item">

                <img
                    src="${escapeHTML(item.image)}"
                    alt="${escapeHTML(item.title)}"
                >

                <div>
                    <h4>${escapeHTML(item.title)}</h4>

                    <p class="cart-item-price">
                        ${formatCurrency(item.price)}
                    </p>

                    <div class="quantity-controls">

                        <button
                            data-quantity="${item.id}"
                            data-change="-1"
                            type="button">−</button>

                        <span>${item.quantity}</span>

                        <button
                            data-quantity="${item.id}"
                            data-change="1"
                            type="button">+</button>

                    </div>
                </div>

                <button
                    class="remove-btn"
                    data-remove="${item.id}"
                    type="button">
                    Remove
                </button>

            </article>
        `).join("");
    }

    updateCartSummary();
}

/* UPDATE SUBTOTAL, TAX, SHIPPING AND TOTAL */

function updateCartSummary() {
    const totals = calculateTotals();

    document.getElementById("subtotalValue").textContent =
        formatCurrency(totals.subtotal);

    document.getElementById("taxValue").textContent =
        formatCurrency(totals.tax);

    document.getElementById("shippingValue").textContent =
        totals.shipping === 0
            ? "FREE"
            : formatCurrency(totals.shipping);

    document.getElementById("totalValue").textContent =
        formatCurrency(totals.total);

    const shippingNote = document.getElementById("shippingNote");

    shippingNote.textContent =
        totals.subtotal >= FREE_SHIPPING_LIMIT
            ? "You've unlocked free shipping!"
            : `Add ${formatCurrency(FREE_SHIPPING_LIMIT - totals.subtotal)} more for free shipping.`;

    document.getElementById("checkoutBtn").disabled =
        cart.length === 0;
}

/* OPEN AND CLOSE CART */

function openCart() {
    cartDrawer.classList.add("open");
    drawerBackdrop.classList.add("show");

    document.body.style.overflow = "hidden";
}

function closeCart() {
    cartDrawer.classList.remove("open");
    drawerBackdrop.classList.remove("show");

    document.body.style.overflow = "";
}

/* CHECKOUT */

function openCheckout() {
    if (cart.length === 0) return;

    closeCart();

    const reference = "DT-" + Date.now().toString().slice(-8);

    document.getElementById("orderReference").textContent = reference;

    document.getElementById("checkoutBackdrop").classList.add("show");
}

function closeCheckout() {
    document.getElementById("checkoutBackdrop").classList.remove("show");
}

function finishCheckout() {
    cart = [];

    saveCart();
    renderCart();

    closeCheckout();

    showToast("Thank you for shopping with DatheonStore!");
}

/* SEARCH EVENTS */

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    searchTerm = searchInput.value.trim().toLowerCase();

    renderProducts();
});

searchInput.addEventListener("input", function() {
    searchTerm = searchInput.value.trim().toLowerCase();

    renderProducts();
});

/* CATEGORY FILTER EVENTS */

categoryFilters.addEventListener("click", function(event) {
    const button = event.target.closest("[data-category]");

    if (!button) return;

    activeCategory = button.dataset.category;

    document.querySelectorAll(".filter-btn").forEach(filter => {
        filter.classList.remove("active");
    });

    button.classList.add("active");

    renderProducts();
});

/* SORT EVENTS */

sortSelect.addEventListener("change", renderProducts);

/* ADD TO CART EVENTS */

productGrid.addEventListener("click", function(event) {
    const button = event.target.closest("[data-add]");

    if (!button) return;

    addToCart(Number(button.dataset.add));
});

/* CART QUANTITY AND REMOVE EVENTS */

cartItemsContainer.addEventListener("click", function(event) {
    const quantityButton = event.target.closest("[data-quantity]");
    const removeButton = event.target.closest("[data-remove]");

    if (quantityButton) {
        changeQuantity(
            Number(quantityButton.dataset.quantity),
            Number(quantityButton.dataset.change)
        );
    }

    if (removeButton) {
        removeFromCart(Number(removeButton.dataset.remove));
    }
});

/* CART BUTTON EVENTS */

document.getElementById("cartOpenBtn")
    .addEventListener("click", openCart);

document.getElementById("cartCloseBtn")
    .addEventListener("click", closeCart);

document.getElementById("continueShoppingBtn")
    .addEventListener("click", closeCart);

drawerBackdrop.addEventListener("click", closeCart);

/* CHECKOUT BUTTON EVENTS */

document.getElementById("checkoutBtn")
    .addEventListener("click", openCheckout);

document.getElementById("checkoutCloseBtn")
    .addEventListener("click", closeCheckout);

document.getElementById("finishCheckoutBtn")
    .addEventListener("click", finishCheckout);

document.getElementById("checkoutBackdrop")
    .addEventListener("click", function(event) {
        if (event.target.id === "checkoutBackdrop") {
            closeCheckout();
        }
    });

/* KEYBOARD EVENT */

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeCart();
        closeCheckout();
    }
});

/* INITIALIZE APPLICATION */

renderCart();
fetchProducts();
