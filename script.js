const API_URL = "https://dummyjson.com/products?limit=250";

const productsGrid = document.getElementById("productsGrid");
const statusMsg = document.getElementById("statusMsg");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");

const cartBtn = document.getElementById("cartBtn");
const cartModal = document.getElementById("cartModal");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartItemsDiv = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

let allProducts = [];
let selectedCategory = "all";
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Choti categories ko main categories mein group karna
function getMainCategory(subCategory) {
  const electronics = ["smartphones", "laptops", "tablets", "mobile-accessories"];
  const fashion = [
    "mens-shirts", "mens-shoes", "mens-watches",
    "womens-dresses", "womens-shoes", "womens-watches",
    "womens-bags", "womens-jewellery", "tops", "sunglasses"
  ];
  const home = ["furniture", "home-decoration", "kitchen-accessories"];
  const beauty = ["beauty", "fragrances", "skin-care"];

  if (electronics.includes(subCategory)) return "electronics";
  if (fashion.includes(subCategory)) return "fashion";
  if (home.includes(subCategory)) return "home";
  if (beauty.includes(subCategory)) return "beauty";
  return "groceries";
}

// 1. API se products fetch karna
async function fetchProducts() {
  try {
    statusMsg.textContent = "Loading products...";
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }

    const data = await response.json();

    // DummyJSON se aane wale data ko clean format mein convert karna
    allProducts = data.products.map((p) => ({
      id: p.id,
      title: p.title,
      price: p.price,
      image: p.thumbnail,
      category: p.category,
      mainCategory: getMainCategory(p.category)
    }));

    statusMsg.textContent = "";
    displayProducts(allProducts);
  } catch (error) {
    statusMsg.textContent = "Error loading products. Please check your internet.";
    console.error(error);
  }
}

// 2. Products ko screen par dikhana
function displayProducts(products) {
  productsGrid.innerHTML = "";

  if (products.length === 0) {
    statusMsg.textContent = "No matching products found.";
    return;
  }

  statusMsg.textContent = "";
  products.forEach((product) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${product.image}" alt="${product.title}" />
      <div>
        <p class="category">${product.category}</p>
        <h3>${product.title}</h3>
        <p class="price">$${product.price.toFixed(2)}</p>
        <button class="add-btn" onclick="addToCart(${product.id})">Add to Cart</button>
      </div>
    `;
    productsGrid.appendChild(card);
  });
}

// 3. Search aur Category Filter apply karna
function applyFilters() {
  const searchText = searchInput.value.toLowerCase();

  const filtered = allProducts.filter((product) => {
    const matchesCategory =
      selectedCategory === "all" || product.mainCategory === selectedCategory;
    const matchesSearch = product.title.toLowerCase().includes(searchText);
    return matchesCategory && matchesSearch;
  });

  displayProducts(filtered);
}

searchInput.addEventListener("input", applyFilters);

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(".filter-btn.active").classList.remove("active");
    btn.classList.add("active");
    selectedCategory = btn.dataset.category;
    applyFilters();
  });
});

// 4. Cart Functions
function addToCart(id) {
  const product = allProducts.find((p) => p.id === id);
  const existingItem = cart.find((item) => item.id === id);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveAndUpdateCart();
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }
  saveAndUpdateCart();
}

function saveAndUpdateCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCount.textContent = totalItems;
  cartTotal.textContent = totalPrice.toFixed(2);

  cartItemsDiv.innerHTML = "";
  if (cart.length === 0) {
    cartItemsDiv.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }

  cart.forEach((item) => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <div style="flex:1;">
        <strong>${item.title.slice(0, 25)}...</strong>
        <p>$${item.price.toFixed(2)} x ${item.qty}</p>
      </div>
      <div class="qty-controls">
        <button onclick="changeQty(${item.id}, -1)">-</button>
        <button onclick="changeQty(${item.id}, 1)">+</button>
      </div>
    `;
    cartItemsDiv.appendChild(div);
  });
}

// Modal Open / Close & Checkout
cartBtn.addEventListener("click", () => cartModal.classList.remove("hidden"));
closeCartBtn.addEventListener("click", () => cartModal.classList.add("hidden"));

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  alert("Order placed successfully! Thank you for shopping.");
  cart = [];
  saveAndUpdateCart();
  cartModal.classList.add("hidden");
});

// Page load par functions chalayein
fetchProducts();
updateCartUI();
