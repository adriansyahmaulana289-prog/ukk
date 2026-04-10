// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let firstPurchase = localStorage.getItem('firstPurchase') !== 'false';

// Function to add item to cart
window.addToCartShop = function(e, btn) {
    e.preventDefault();
    const pro = btn.closest('.pro');
    const productName = pro.querySelector('h5').textContent;
    const price = pro.querySelector('h4').textContent;
    const imageSrc = pro.querySelector('img').src;
    addToCart(productName, price, imageSrc);
    btn.textContent = '✅ Ditambah!';
    setTimeout(() => btn.textContent = '🛒 Tambah ke Keranjang', 1500);
};

window.addToCartIndex = window.addToCartShop;

function addToCart(productName, price, imageSrc) {
    // Convert to relative path if absolute
    if (imageSrc.startsWith('http') || imageSrc.startsWith('file://')) {
        imageSrc = imageSrc.split('/').slice(-3).join('/'); // Get last 3 parts: image/product/p2.png
    }

    let displayPrice = price;
    if (firstPurchase) {
        // Diskon 20% untuk pembelian pertama
        const discountPrice = parseFloat(price.replace('k', '000')) * 0.8;
        displayPrice = Math.round(discountPrice / 1000) + 'k';
    }

    const item = {
        name: productName,
        price: displayPrice,
        originalPrice: price,
        image: imageSrc,
        quantity: 1,
        isDiscounted: firstPurchase
    };

    // Check if item already exists
    const existingItem = cart.find(cartItem => cartItem.name === productName);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push(item);
    }

    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));

    // Update cart count
    updateCartCount();

    // Show notification
    const message = firstPurchase ? `Ditambahkan ke keranjang! Diskon pembelian pertama 20%` : `${productName} ditambahkan ke keranjang!`;
    alert(message);
}

// Function to update cart count in navbar
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const cartLinks = document.querySelectorAll('#navbar li a[href="cart.html"], #cart-count, #cart-count-shop, #cart-count-checkout, #cart-count-contact');
    cartLinks.forEach(link => {
        if (cartCount > 0 && link.tagName !== 'SPAN') {
            link.innerHTML = `🛒 <span style="font-size: 12px; background: red; color: white; border-radius: 50%; padding: 2px 6px; margin-left: -10px; margin-top: -15px; position: relative;">${cartCount}</span>`;
        } else if (link.tagName === 'SPAN') {
            link.textContent = cartCount;
        }
    });
}

// Function to check and update login status
function updateLoginStatus() {
    const user = JSON.parse(localStorage.getItem('user'));
    const navbar = document.querySelector('#navbar');
    if (!navbar) return;
    
    // Clear existing login/logout li
    const loginLis = navbar.querySelectorAll('li a[href="login.html"], li a[href="#"]:contains("Keluar"), li:has(a:contains("Profil")');
    loginLis.forEach(li => li.closest('li')?.remove());
    
    // Find login position li (before cart)
    const cartLi = Array.from(navbar.children).find(li => li.querySelector('.cart-link'));
    const insertBeforeLi = cartLi || navbar.lastElementChild;
    
    if (user) {
        // Profil li
        const profileLi = document.createElement('li');
        profileLi.innerHTML = `<a href="profile.html">${user.given_name} <i class="fa fa-user"></i></a>`;
        navbar.insertBefore(profileLi, insertBeforeLi);
        
        // Keluar li
        const logoutLi = document.createElement('li');
        logoutLi.innerHTML = `<a href="#" onclick="logoutUser();return false;" style="color: #dc3545;">Logout User</a>`;
        navbar.insertBefore(logoutLi, insertBeforeLi);
        
        window.logoutUser = logout;
    }
    
    updateCartCount();
}

// Role login check for Admin & Petugas
function checkRoleAccess(rolePage) {
    const loggedIn = localStorage.getItem(rolePage + 'LoggedIn');
    if (!loggedIn) {
        const username = prompt('Username ' + rolePage.charAt(0).toUpperCase() + rolePage.slice(1) + ':');
        const password = prompt('Password:');
        
        const credentials = {
            'admin': {user: 'admin', pass: 'admin123'},
            'petugas': {user: 'petugas', pass: 'petugas123'}
        };
        
        if (credentials[rolePage] && username === credentials[rolePage].user && password === credentials[rolePage].pass) {
            localStorage.setItem(rolePage + 'LoggedIn', 'true');
            localStorage.setItem(rolePage + 'User', username);
            window.location.href = rolePage + '.html';
        } else {
            alert('Login gagal! Username/password salah.');
            window.history.back();
        }
    }
}

// Role login check - Navbar clicks
function initRoleLinks() {
    // Admin links
    const adminLinks = document.querySelectorAll('a[href="admin.html"], a:contains("Admin")');
    adminLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const loggedIn = localStorage.getItem('adminLoggedIn');
            if (!loggedIn) {
                const username = prompt('Admin Username:');
                const password = prompt('Admin Password:');
                if (username === 'admin' && password === 'admin123') {
                    localStorage.setItem('adminLoggedIn', 'true');
                    window.location.href = 'admin.html';
                } else {
                    alert('Login salah!');
                }
            } else {
                window.location.href = 'admin.html';
            }
        });
    });
    
    // Petugas links
    const petugasLinks = document.querySelectorAll('a[href="petugas.html"], a:contains("Petugas")');
    petugasLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const loggedIn = localStorage.getItem('petugasLoggedIn');
            if (!loggedIn) {
                const username = prompt('Petugas Username:');
                const password = prompt('Petugas Password:');
                if (username === 'petugas' && password === 'petugas123') {
                    localStorage.setItem('petugasLoggedIn', 'true');
                    window.location.href = 'petugas.html';
                } else {
                    alert('Login salah!');
                }
            } else {
                window.location.href = 'petugas.html';
            }
        });
    });
}

// Initialize role links on every page load
document.addEventListener('DOMContentLoaded', initRoleLinks);

function setActiveNav() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('#navbar a[href]');
    links.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });
}

function mobileToggle() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.querySelector('.hamburger');
    navbar.classList.toggle('active');
    
    // Animate hamburger to X
    const spans = hamburger.querySelectorAll('span');
    spans[0].style.transform = navbar.classList.contains('active') ? 'rotate(-45deg) translate(-5px, 6px)' : 'rotate(0)';
    spans[1].style.opacity = navbar.classList.contains('active') ? '0' : '1';
    spans[2].style.transform = navbar.classList.contains('active') ? 'rotate(45deg) translate(-5px, -6px)' : 'rotate(0)';
}

// Close mobile menu on link click
document.addEventListener('click', function(e) {
    if (e.target.matches('#navbar a[href]')) {
        const navbar = document.getElementById('navbar');
        navbar.classList.remove('active');
        const hamburger = document.querySelector('.hamburger');
        const spans = hamburger.querySelectorAll('span');
        spans[0].style.transform = 'rotate(0)';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'rotate(0)';
        setActiveNav();
    }
});

// Hamburger click
document.addEventListener('click', function(e) {
    if (e.target.closest('.hamburger')) {
        mobileToggle();
    }
});

// UpdateLoginStatus now calls setActiveNav
const originalUpdateLoginStatus = updateLoginStatus;
updateLoginStatus = function() {
    originalUpdateLoginStatus();
    setTimeout(setActiveNav, 100); // Small delay for DOM updates
};



// Function to logout

    updateLoginStatus();
    alert('Berhasil keluar!');


// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    updateLoginStatus();

    // Add event listeners to cart buttons
    const cartButtons = document.querySelectorAll('.add-to-cart-btn');
    cartButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();

            // Add color transition class
            this.classList.add('clicked');

            // Remove class after animation
            setTimeout(() => {
                this.classList.remove('clicked');
            }, 300);

            // Get product details from the parent .pro element
            const proElement = this.closest('.pro');
            const productName = proElement.querySelector('h5').textContent;
            const price = proElement.querySelector('h4').textContent;
            const imageSrc = proElement.querySelector('img').src;

            addToCart(productName, price, imageSrc);
        });
    });
});

// Update cart count for checkout page too
if (document.getElementById('cart-count-checkout')) {
    updateCartCount();
}
if (document.getElementById('cart-count-shop')) {
    updateCartCount();
}
if (document.getElementById('cart-count-contact')) {
    updateCartCount();
}

// === PRODUCT COMMENTS FEATURE ===
let productComments = JSON.parse(localStorage.getItem('productComments')) || {};

function initComments() {
    const products = document.querySelectorAll('.pro');
    products.forEach(pro => {
        const productName = pro.dataset.name || pro.querySelector('h5').textContent;
        createCommentsSection(pro, productName);
        loadComments(pro, productName);
    });
}

function createCommentsSection(pro, productName) {
    let commentsSection = pro.querySelector('.comments-section');
    if (!commentsSection) {
        commentsSection = document.createElement('div');
        commentsSection.className = 'comments-section';
        commentsSection.innerHTML = `
            <div class="comments-list" style="max-height: 100px; overflow-y: auto; margin: 10px 0;"></div>
            <div class="add-comment" style="display: flex !important;">
                <input type="text" class="comment-input" placeholder="Komentar (login untuk simpan)" data-product="${productName}">
                <button class="comment-btn small" data-product="${productName}">Kirim</button>
            </div>
        `;
        pro.querySelector('.des').parentNode.appendChild(commentsSection);
    }
}

function loadComments(pro, productName) {
    const commentsList = pro.querySelector('.comments-list');
    if (!commentsList) return;
    
    const comments = productComments[productName] || [];
    commentsList.innerHTML = comments.slice(-3).map(c => `
        <div class="comment-item">
            <strong>${c.user}</strong> <small>${c.date}</small>
            <p>${c.text}</p>
        </div>
    `).join('');
    
    // Show/hide add-comment if logged in
    const user = JSON.parse(localStorage.getItem('user'));
    const addComment = pro.querySelector('.add-comment');
    if (addComment) {
        addComment.style.display = user ? 'flex' : 'none';
        const input = pro.querySelector('.comment-input');
        if (input) input.style.display = user ? 'block' : 'none';
    }
}

function addComment(productName) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        alert('Silakan login untuk simpan komentar!');
        window.location.href = 'login.html';
        return;
    }
    
    const pro = Array.from(document.querySelectorAll('.pro')).find(p => p.dataset.name === productName || p.querySelector('h5').textContent === productName);
    const input = document.querySelector(`.comment-input[data-product="${productName}"]`);
    const text = input.value.trim();
    
    if (text.length < 3) {
        alert('Komentar minimal 3 karakter');
        return;
    }
    
    if (!productComments[productName]) productComments[productName] = [];
    productComments[productName].push({
        user: user.given_name || user.email.split('@')[0],
        text: text,
        date: new Date().toLocaleString('id-ID')
    });
    
    localStorage.setItem('productComments', JSON.stringify(productComments));
    input.value = '';
    loadComments(pro, productName);
    alert('Komentar tersimpan!');
}

// New: Order item comment
function addOrderItemComment(orderId, itemName) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return;
    
    const input = document.querySelector(`.order-comment-input[data-order="${orderId}"][data-product="${itemName}"]`);
    const text = input.value.trim();
    
    if (text.length < 3) {
        alert('Review minimal 3 karakter');
        return;
    }
    
    if (!productComments[itemName]) productComments[itemName] = [];
    productComments[itemName].push({
        user: user.given_name || user.email.split('@')[0],
        text: text,
        date: new Date().toLocaleString('id-ID'),
        orderId: orderId,
        type: 'order-review'
    });
    
    localStorage.setItem('productComments', JSON.stringify(productComments));
    input.value = '';
    input.placeholder = `Review "${itemName}" tersimpan!`;
    setTimeout(() => input.placeholder = `Komentar untuk ${itemName}`, 2000);
    alert('Review order item tersimpan! Tampil di toko.');
}

// Event delegation for comment buttons + order comments
document.addEventListener('click', function(e) {
    const btn = e.target.closest('.comment-btn');
    if (btn) {
        const productName = btn.dataset.product || btn.dataset.productName;
        const orderId = btn.dataset.order;
        if (orderId) {
            const input = btn.previousElementSibling;
            const text = input.value.trim();
            if (text) addOrderItemComment(orderId, productName, text);
        } else if (productName) {
            addComment(productName);
        }
    }
});

// FIXED DOMContentLoaded
if (!window.commentsInited) {
    window.commentsInited = true;
    document.addEventListener('DOMContentLoaded', function() {
        updateCartCount();
        updateLoginStatus();
        
        if (document.querySelector('.pro')) {
            initComments();
        }
        
        const cartButtons = document.querySelectorAll('.add-to-cart-btn');
        cartButtons.forEach(button => button.addEventListener('click', function(e) {
            e.preventDefault();
            this.classList.add('clicked');
            setTimeout(() => this.classList.remove('clicked'), 300);
            
            const proElement = this.closest('.pro');
            const productName = proElement.querySelector('h5').textContent;
            const price = proElement.querySelector('h4').textContent;
            const imageSrc = proElement.querySelector('img').src;
            addToCart(productName, price, imageSrc);
        }));
    });
}

// SHOP SEARCH GLOBAL FUNCTION
window.filterProducts = function() {
    const query = document.getElementById('product-search')?.value.toLowerCase() || '';
    const products = document.querySelectorAll('.pro');
    let visibleCount = 0;
    products.forEach(product => {
        const h5 = product.querySelector('h5');
        if (h5) {
            const name = h5.textContent.toLowerCase();
            if (query === '' || name.includes(query)) {
                product.style.display = 'block';
                visibleCount++;
            } else {
                product.style.display = 'none';
            }
        } else {
            product.style.display = 'block';
        }
    });
    initComments();
    console.log(`Found ${visibleCount} products for "${query}"`);
};

window.clearSearch = function() {
    const input = document.getElementById('product-search');
    if (input) input.value = '';
    window.filterProducts();
};

// Re-init on window load too
window.addEventListener('load', function() {
    if (document.querySelector('.pro')) initComments();
});



