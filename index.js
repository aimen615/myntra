// 🏗️ MAIN STRUCTURE

let allProducts = [];
const selectedFilters = {};

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    loadProducts();
    setupEventListeners();
}

// 📦 PRODUCT RENDERING

function renderProducts(products) {
    const listContainer = document.querySelector(".list-container");
    const ul = listContainer.querySelector(".list") || document.querySelector(".list");
    if (!ul) return console.error("product list UL not found");
    
    ul.innerHTML = "";
    updateProductCount(products.length);

    products.forEach(product => {
        const productElement = createProductElement(product);
        ul.appendChild(productElement);
    });
}

function createProductElement(product) {
    const li = document.createElement("li");
    li.classList.add("top-left-product");

    const productHTML = `
        <div class="search-product">
            ${createProductImage(product)}
            ${createProductContent(product)}
        </div>
    `;
    
    li.innerHTML = productHTML;
    setupProductInteractions(li, product);
    return li;
}

function createProductImage(product) {
    return `
        <picture class="img-responsive">
            ${product.ad ? '<div class="ad-container">AD</div>' : ''}
            <img class="top-left-product-image" src="${product.image}" alt="">
            ${createRatingElement(product.rating)}
        </picture>
    `;
}

function createProductContent(product) {
    return `
        <div class="content-wrap">
            <div class="text-wrap">
                <h3 class="product-title">${product.brand}</h3>
                <h4 class="product-description">${product.description}</h4>
                ${createPriceElement(product.price)}
                ${product.coupon ? createCouponElement(product) : ''}
                ${createWishlistElement()}
            </div>
            <div class="invicible-space"></div>
        </div>
    `;
}

// ⭐ PRODUCT COMPONENTS

function createRatingElement(rating) {
    return `
        <div class="rating-container">
            <span class="rating-text">${rating.value}</span>
            <span class="rating-star"></span>
            <span class="rating-bar">|</span>
            <span class="rating-count">${rating.count}</span>
        </div>
    `;
}

function createPriceElement(price) {
    return `
        <div class="price-container">
            <span class="price">
                <svg class="ruppe-symbol" width="17" height="17" viewBox="0 0 24 24" fill="#282C3F">
                    <!-- Rupee symbol -->
                </svg>
                <span class="price-value">${price.current}</span>
            </span>
            <span class="orginal-price-font">
                <svg class="ruppe-symbol-striked" width="10" height="10" viewBox="0 0 9 10">
                    <!-- Striked rupee symbol -->
                </svg>
                <span class="price-value-orginal">${price.orginal}</span>
            </span>
            <span class="disc-percent">(${price.discountPercent}% OFF)</span>
        </div>
    `;
}

function createCouponElement(product) {
    return `
        <div class="couponPLP">
            <span class="identifier">Best Price</span>
            <span class="identifier">₹${product.bestPrice}</span>
            <span class="other-description">with</span>
            <span class="other-description-two">coupon</span>
        </div>
    `;
}

function createWishlistElement() {
    return `
        <div class="whishlist-icon-container">
            <svg width="24" height="24" viewBox="0 0 24 24">
                <!-- Heart icon SVG -->
            </svg>
        </div>
    `;
}

function setupProductInteractions(li, product) {
    const wishlist = li.querySelector('.whishlist-icon-container');
    wishlist.addEventListener('click', function() {
        this.classList.toggle('whishlist-active');
    });
}

function updateProductCount(count) {
    const itemCount = document.querySelector(".header-title-text-sub");
    if (itemCount) itemCount.textContent = `${count} items`;
}

// 📥 DATA LOADING

function loadProducts() {
    fetch("./index.json")
        .then((res) => res.json())
        .then((data) => {
            allProducts = data.products || [];
            renderProducts(allProducts);
            if (data.filters) {
                setupFilters(data.filters);
            }
        })
        .catch((err) => console.error("Error loading JSON:", err));
}

// 🔍 FILTER SYSTEM

// FILTER SETUP
function setupFilters(filters) {
    const leftPanel = document.querySelector(".filters");
    const rightPanel = document.querySelector(".filter-section-right");
    if (!leftPanel || !rightPanel) return;

    rightPanel.innerHTML = `<ul class="filter-options"></ul>`;
    leftPanel.innerHTML = "";

    Object.keys(filters).forEach((key) => {
        createFilterCategory(leftPanel, key, filters[key]);
    });

    // Auto-select first filter
    const firstLeft = leftPanel.querySelector(".selected-filter");
    if (firstLeft) firstLeft.click();
}

function createFilterCategory(container, key, values) {
    const ripple = document.createElement("div");
    ripple.classList.add("ripple-container");

    const li = document.createElement("li");
    li.classList.add("selected-filter");
    li.dataset.filterKey = key;

    const labelText = key.replace(/_/g, " ");
    const label = document.createElement("label");
    label.textContent = labelText;
    li.appendChild(label);

    // Add highlighter for "More Filters"
    if (key === "More_Filters" || labelText.toLowerCase() === "more filters") {
        const highlighter = document.createElement("span");
        highlighter.classList.add("filter-highlighter");
        li.appendChild(highlighter);
    }

    ripple.appendChild(li);
    container.appendChild(ripple);

    li.addEventListener("click", () => {
        document.querySelectorAll(".selected-filter").forEach((el) => 
            el.classList.remove("selected-filter-dot")
        );
        li.classList.add("selected-filter-dot");
        populateRightPanel(key, values);
    });
}

// RIGHT PANEL POPULATION
function populateRightPanel(key, values) {
    const rightPanel = document.querySelector(".filter-section-right");
    if (!rightPanel) return;
    
    const rightList = rightPanel.querySelector(".filter-options");
    rightList.innerHTML = "";

    addSearchIfNeeded(key, rightList);
    renderFilterOptions(key, values, "");
}

function addSearchIfNeeded(key, container) {
    const keyNormalized = key.toLowerCase();
    const searchableFilters = ["size", "brand", "color", "country_of_origin"];
    
    if (searchableFilters.includes(keyNormalized)) {
        const placeholder = getSearchPlaceholder(keyNormalized);
        const searchDiv = createSearchElement(placeholder);
        container.appendChild(searchDiv);

        const input = searchDiv.querySelector(".searchInput");
        input.addEventListener("input", (e) => {
            const term = e.target.value.trim().toLowerCase();
            renderFilterOptions(key, values, term);
        });
    }
}

function getSearchPlaceholder(key) {
    const placeholders = {
        "size": "Search by Size",
        "brand": "Search by Brand", 
        "color": "Search by Color",
        "country_of_origin": "Search by Country of Origin"
    };
    return placeholders[key] || "Search";
}

function createSearchElement(placeholder) {
    const searchDiv = document.createElement("div");
    searchDiv.classList.add("ripple-container");
    searchDiv.innerHTML = `
        <div class="client-search">
            <svg width="14" height="14" viewBox="0 0 24 24">
                <!-- Search icon SVG -->
            </svg>
            <input class="searchInput" placeholder="${placeholder}" type="text" />
        </div>
    `;
    return searchDiv;
}

// FILTER OPTIONS RENDERING
function renderFilterOptions(key, values, searchTerm) {
    const rightList = document.querySelector(".filter-options");
    const firstChild = rightList.firstElementChild;
    
    rightList.innerHTML = "";
    if (firstChild && firstChild.querySelector(".searchInput")) {
        rightList.appendChild(firstChild);
    }

    if (Array.isArray(values)) {
        renderCheckboxOptions(key, values, searchTerm);
    } else if (typeof values === "object" && values.min !== undefined) {
        renderPriceSlider(values);
    }
}

function renderCheckboxOptions(key, values, searchTerm) {
    const colorMap = {
        Brown: "#964B00", Burgundy: "#800020", "Camel Brown": "#C19A6B",
        Champagne: "#F7E7CE", Charcoal: "#36454F", "Coffee Brown": "#4B3621",
        Copper: "#B87333", Coral: "#FF7F50", Cream: "#FFFDD0",
        Black: "#000000", Blue: "#0000FF", Beige: "#F5F5DC",
        Bronze: "#CD7F32", Assorted: "#C0C0C0"
    };

    values.forEach(val => {
        if (searchTerm && !val.toLowerCase().includes(searchTerm.toLowerCase())) return;

        const option = document.createElement("li");
        option.classList.add("normalValueContainer");
        
        let colorSpan = "";
        if (key.toLowerCase() === "color") {
            const colorCode = colorMap[val] || val;
            colorSpan = `<span class="filtercolors" style="background-color:${colorCode};"></span>`;
        }

        option.innerHTML = `
            <label class="checkbox">
                <input type="checkbox" data-filter-key="${key}" value="${val}">
                <div class="checkboxIndicator"></div>
                ${colorSpan}
                <div class="filterValues">${val}</div>
            </label>
        `;
        document.querySelector(".filter-options").appendChild(option);
    });
}

function renderPriceSlider(priceData) {
    const rightList = document.querySelector(".filter-options");
    rightList.insertAdjacentHTML("beforeend", createPriceSliderHTML(priceData));
    
    setTimeout(() => {
        initPriceSlider(priceData);
    }, 0);
}

function createPriceSliderHTML(priceData) {
    return `
        <div class="price-info">
            <div class="price-title">Selected price range</div>
            <div class="price-range">${priceData.currency}${priceData.min} - ${priceData.currency}${priceData.max}</div>
            <div class="price-info-count">products found</div>
        </div>   
        <div class="container">
            <div style="margin-left: 32px; margin-right: 32px; position: absolute; overflow: hidden; display: flex; align-items: baseline;">
                <div class="histogram" style="width: 56.6667px; height: 64px; display: inline-block; background-color: #f6f6f6;"></div>
                <div class="histogram" style="width: 56.6667px; height: 45.7143px; display: inline-block; background-color: #f6f6f6;"></div>
                <div class="histogram" style="width: 56.6667px; height: 33.5238px; display: inline-block; background-color: #f6f6f6;"></div>
            </div>
            <div class="slider" style="position: relative; top: 48px; width: 226px; height: 4px; margin: 8px; cursor: pointer;">
                <div class="track" style="position: absolute; width: 198px; z-index: 1; left: 12px; top: 16px; border-radius: 4px; background-color: #eaeaec; height: 4px"></div>
                <div class="train" style="position: absolute; z-index: 2; left: 0px; right: 4px; top: 16px; background-color: #ff3f6c; border-radius: 4px; height: 4px"></div>
                <div class="thumb-left" style="position: absolute; left: 0px; background-color: white; border: 1px solid rgb(255, 63, 108); box-shadow: rgba(0, 0, 0, 0.4) 0px 2px 4px 0px; border-radius: 100%; z-index: 3; top: 4px; width: 24px; height: 24px;"></div>
                <div class="thumb-right" style="position: absolute; left: 194px; background-color: white; border: 1px solid rgb(255, 63, 108); box-shadow: rgba(0, 0, 0, 0.4) 0px 2px 4px 0px; border-radius: 100%; z-index: 3; width: 32px; height: 32px;"></div>
            </div>
        </div>
    `;
}

// 💰 PRICE SLIDER

function initPriceSlider(priceData) {
    const slider = document.querySelector(".slider");
    const thumbLeft = document.querySelector(".thumb-left");
    const thumbRight = document.querySelector(".thumb-right");
    const train = document.querySelector(".train");
    const priceRange = document.querySelector(".price-range");
    const priceInfoCount = document.querySelector(".price-info-count");

    if (!slider || !thumbLeft || !thumbRight) return;

    const sliderWidth = slider.offsetWidth;
    const minPrice = 0;
    const maxPrice = 41000;

    let leftValue = minPrice;
    let rightValue = maxPrice;

    function updateSlider() {
        const leftPercent = (leftValue / maxPrice) * 100;
        const rightPercent = (rightValue / maxPrice) * 100;

        thumbLeft.style.left = `${leftPercent}%`;
        thumbRight.style.left = `${rightPercent}%`;
        train.style.left = `${leftPercent}%`;
        train.style.right = `${100 - rightPercent}%`;

        priceRange.textContent = `₹${leftValue.toLocaleString()} - ₹${rightValue.toLocaleString()}`;

        const productCount = allProducts.filter(
            p => p.price.current >= leftValue && p.price.current <= rightValue
        ).length;
        priceInfoCount.textContent = `${productCount} products found`;

        selectedFilters.Price = {
            min: leftValue,
            max: rightValue,
            currency: "₹",
        };
    }

    function makeDraggable(thumb, isLeft) {
        thumb.addEventListener("mousedown", (e) => {
            e.preventDefault();
            const startX = e.clientX;
            const startLeft = parseInt(thumb.style.left) || 0;

            function onMouseMove(e) {
                const deltaX = e.clientX - startX;
                let newLeft = startLeft + (deltaX / sliderWidth) * 100;
                newLeft = Math.max(0, Math.min(newLeft, 100));

                if (isLeft) {
                    newLeft = Math.min(newLeft, (rightValue / maxPrice) * 100 - 2);
                    leftValue = Math.round((newLeft / 100) * maxPrice);
                } else {
                    newLeft = Math.max(newLeft, (leftValue / maxPrice) * 100 + 2);
                    rightValue = Math.round((newLeft / 100) * maxPrice);
                }

                updateSlider();
            }

            function onMouseUp() {
                document.removeEventListener("mousemove", onMouseMove);
                document.removeEventListener("mouseup", onMouseUp);
            }

            document.addEventListener("mousemove", onMouseMove);
            document.addEventListener("mouseup", onMouseUp);
        });
    }

    makeDraggable(thumbLeft, true);
    makeDraggable(thumbRight, false);
    updateSlider();
}

// 🎯 FILTER APPLICATION

// FILTER SELECTION HANDLING
document.addEventListener("change", function(e) {
    if (e.target.matches('.filter-options input[type="checkbox"]')) {
        handleCheckboxSelection(e.target);
    }
});

function handleCheckboxSelection(checkbox) {
    const key = checkbox.dataset.filterKey;
    const val = checkbox.value;
    if (!key) return;

    if (!selectedFilters[key]) selectedFilters[key] = new Set();

    if (checkbox.checked) {
        selectedFilters[key].add(val);
    } else {
        selectedFilters[key].delete(val);
        if (selectedFilters[key].size === 0) delete selectedFilters[key];
    }

    updateCheckboxVisual(checkbox);
}

function updateCheckboxVisual(checkbox) {
    const label = checkbox.closest("label");
    const filterValue = label.querySelector(".filterValues");
    
    if (checkbox.checked) {
        label.classList.add("active-filter");
        if (filterValue) filterValue.style.fontFamily = "bold";
    } else {
        label.classList.remove("active-filter");
        if (filterValue) filterValue.style.fontFamily = "regular";
    }
}

// APPLY FILTERS
function setupApplyFilterButton() {
    const applyBtn = document.querySelector(".filter-btn-footer-right");
    if (applyBtn) {
        applyBtn.addEventListener("click", applyFilters);
    }
}

function applyFilters() {
    if (Object.keys(selectedFilters).length === 0) {
        renderProducts(allProducts);
        closeFilterPage();
        return;
    }

    let filtered = allProducts.slice();
    filtered = applyAllFilters(filtered);
    renderProducts(filtered);
    closeFilterPage();
}

function applyAllFilters(products) {
    Object.keys(selectedFilters).forEach(filterKey => {
        const valuesSet = selectedFilters[filterKey];
        if (!valuesSet || valuesSet.size === 0) return;

        const valuesArray = Array.from(valuesSet).map(v => v.toString().toLowerCase());
        const filterKeyLower = filterKey.toLowerCase();

        switch(filterKeyLower) {
            case "price":
                products = products.filter(p => 
                    p.price.current >= selectedFilters.Price.min && 
                    p.price.current <= selectedFilters.Price.max
                );
                break;
                
            case "discount_range":
                products = products.filter(p => 
                    valuesArray.some(val => applyDiscountFilter(p.price.discountPercent, val))
                );
                break;
                
            case "color":
                products = products.filter(p => 
                    valuesArray.some(val => 
                        p.color && p.color.toLowerCase() === val.toLowerCase()
                    )
                );
                break;
                
            case "size":
                products = products.filter(p => 
                    valuesArray.some(val => 
                        (p.size && p.size.toLowerCase() === val.toLowerCase()) ||
                        includesCaseInsensitive(p.description, val)
                    )
                );
                break;
                
            case "categories":
                products = products.filter(p => 
                    valuesArray.some(val => applyCategoryFilter(p, val))
                );
                break;
                
            case "brand":
                products = products.filter(p => 
                    valuesArray.some(val => includesCaseInsensitive(p.brand, val))
                );
                break;
                
            default:
                products = products.filter(p => 
                    valuesArray.some(val => 
                        includesCaseInsensitive(p.brand, val) ||
                        includesCaseInsensitive(p.description, val)
                    )
                );
        }
    });
    
    return products;
}

// HELPER FUNCTIONS
function includesCaseInsensitive(source, term) {
    if (!source || !term) return false;
    return source.toString().toLowerCase().includes(term.toString().toLowerCase());
}

function applyDiscountFilter(discountPercent, filterValue) {
    const discountRanges = {
        "10% and higher": 10, "20% and higher": 20, "30% and higher": 30,
        "40% and higher": 40, "50% and higher": 50, "60% and higher": 60,
        "70% and higher": 70, "80% and higher": 80, "90% and higher": 90
    };
    
    return discountPercent >= (discountRanges[filterValue] || 0);
}

function applyCategoryFilter(product, category) {
    if (includesCaseInsensitive(product.description, category) || 
        includesCaseInsensitive(product.brand, category)) {
        return true;
    }

    const descLower = product.description.toLowerCase();
    const categoryLower = category.toLowerCase();

    const categoryKeywords = {
        "kurtas": () => descLower.includes("kurta") && !descLower.includes("set"),
        "kurta sets": () => descLower.includes("kurta set"),
        "blazers": () => descLower.includes("blazer"),
        "suits": () => descLower.includes("suit")
    };

    return categoryKeywords[categoryLower] ? categoryKeywords[categoryLower]() : false;
}

// 🔄 PAGE NAVIGATION

function openFilter() {
    const homeSection = document.querySelector(".body-wrapper");
    const filterPageWrapper = document.querySelector(".filter-page-wrapper");
    
    if (homeSection) homeSection.style.display = "none";
    if (filterPageWrapper) filterPageWrapper.style.display = "block";
}

function closeFilterPage() {
    const homeSection = document.querySelector(".body-wrapper");
    const filterPageWrapper = document.querySelector(".filter-page-wrapper");
    
    if (filterPageWrapper) filterPageWrapper.style.display = "none";
    if (homeSection) homeSection.style.display = "block";
}

function setupFilterCloseButton() {
    const closeBtn = document.querySelector(".filter-btn-footer");
    if (closeBtn) {
        closeBtn.addEventListener("click", (e) => {
            e.preventDefault();
            closeFilterPage();
        });
    }
}

// 📊 SORTING SYSTEM

function setupSorting() {
    const sortBtn = document.querySelector(".sticky-footer .coloumn:first-child button");
    const sortPopup = document.querySelector(".popup-container-sort");
    const overlay = document.querySelector("#sortOverlay");

    if (sortBtn && sortPopup && overlay) {
        sortBtn.addEventListener("click", () => {
            sortPopup.style.display = "block";
            overlay.style.display = "block";
        });

        overlay.addEventListener("click", () => {
            sortPopup.style.display = "none";
            overlay.style.display = "none";
        });
    }

    setupSortOptions();
}

function setupSortOptions() {
    const sortButtons = document.querySelectorAll(".sortByValues");
    
    sortButtons.forEach(button => {
        button.addEventListener("click", () => {
            sortButtons.forEach(b => b.classList.remove("active"));
            button.classList.add("active");
            applySorting(button.textContent);
            closeSortPopup();
        });
    });
}

function applySorting(sortType) {
    if (!allProducts.length) return;

    let sortedProducts = [...allProducts];
    
    switch(sortType) {
        case "Price: Low to High":
            sortedProducts.sort((a, b) => a.price.current - b.price.current);
            break;
        case "Price: High to Low":
            sortedProducts.sort((a, b) => b.price.current - a.price.current);
            break;
        case "Discount":
            sortedProducts.sort((a, b) => b.price.discountPercent - a.price.discountPercent);
            break;
        case "Customer Rating":
            sortedProducts.sort((a, b) => b.rating.value - a.rating.value);
            break;
    }
    
    renderProducts(sortedProducts);
}

function closeSortPopup() {
    const sortPopup = document.querySelector(".popup-container-sort");
    const overlay = document.querySelector("#sortOverlay");
    
    if (sortPopup) sortPopup.style.display = "none";
    if (overlay) overlay.style.display = "none";
}

// 🚀 INITIALIZATION

function setupEventListeners() {
    setupApplyFilterButton();
    setupFilterCloseButton();
    setupSorting();
}

// Start the application
initializeApp();






