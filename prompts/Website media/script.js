document.addEventListener("DOMContentLoaded", function () {
    // Dropdown
    const profileDropdown = document.querySelector(".profile-dropdown");
    profileDropdown.addEventListener("click", function () {
        const dropdownContent = this.querySelector(".dropdown-content");
        dropdownContent.style.display = dropdownContent.style.display === "block" ? "none" : "block";
    });

    // Create 15 Posts
    const feed = document.querySelector(".feed");
    for (let i = 1; i <= 15; i++) {
        let post = document.createElement("div");
        post.classList.add("post");
        post.innerHTML = `
            <div class="post-header">
                <img src="user${i}.jpg" alt="User ${i}" class="user-avatar">
                <div class="user-info">
                    <p class="username">User ${i}</p>
                    <p class="timestamp">${i} hours ago</p>
                </div>
            </div>
            <p>Check out this amazing product #${i}!</p>
            <div class="image-preview">
                <img src="product${i}.jpg" alt="Product ${i}" class="preview-image">
            </div>
            <div class="post-actions">
                <button class="buy-button">🛒 Buy Now</button>
                <button class="cart-button">➕ Add to Cart</button>
                <button class="wishlist-button">❤️ Add to Wishlist</button>
                <button class="gift-button">🎁 Gift</button>
            </div>
        `;
        feed.appendChild(post);
    }

    // Close dropdown when clicking outside
    document.addEventListener("click", function (event) {
        const dropdownContent = document.querySelector(".dropdown-content");
        if (dropdownContent && !profileDropdown.contains(event.target)) {
            dropdownContent.style.display = "none";
        }
    });

    // Badge counters (Example update logic)
    function updateBadge(id, count) {
        const badge = document.querySelector(`#${id} .badge`);
        if (badge) {
            badge.textContent = count;
            badge.style.display = count > 0 ? "inline-block" : "none";
        }
    }

    // Example usage
    updateBadge("notifications", 3);
    updateBadge("cart", 5);
    updateBadge("messages", 2);

    // Tab Switching
    document.querySelectorAll(".tab-button").forEach(button => {
        button.addEventListener("click", function () {
            // Remove active class from all buttons
            document.querySelectorAll(".tab-button").forEach(btn => btn.classList.remove("active"));
            // Add active class to clicked button
            this.classList.add("active");
        });
    });

});