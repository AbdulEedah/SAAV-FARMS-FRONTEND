// Scroll Reveal Animation
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            if (entry.target.classList.contains('counters')) {
                handleCounters();
            }
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Number Counter Logic
function handleCounters() {
    const nums = document.querySelectorAll('.num');
    nums.forEach(num => {
        const target = +num.getAttribute('data-target');
        const count = +num.innerText;
        const inc = target / 100;
        if (count < target) {
            num.innerText = Math.ceil(count + inc);
            setTimeout(handleCounters, 20);
        } else {
            num.innerText = target;
        }
    });
}
function animateCounters() {
    const counters = document.querySelectorAll('.num');
    const speed = 100; // Lower is faster

    counters.forEach(counter => {
        const updateCount = () => {
            const target = +counter.getAttribute('data-target');
            const count = +counter.innerText;
            const inc = Math.ceil(target / speed);

            if (count < target) {
                counter.innerText = count + inc;
                setTimeout(updateCount, 15); // Fast refresh rate
            } else {
                counter.innerText = target;
            }
        };
        updateCount();
    });
}

// Trigger when the stats-bar is in view
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

statsObserver.observe(document.querySelector('.stats-bar'));
/**
 * SAAV Contact Form & Page Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm');

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault(); // Stop page from reloading

            // 1. Get Form Data
            const submitBtn = this.querySelector('button');
            const originalBtnText = submitBtn.innerText;
            
            // 2. Visual Feedback: Loading State
            submitBtn.innerText = "Sending...";
            submitBtn.style.opacity = "0.7";
            submitBtn.disabled = true;

            // 3. Simulate API Call (e.g., Formspree or EmailJS)
            setTimeout(() => {
                // Reset Button
                submitBtn.innerText = originalBtnText;
                submitBtn.style.opacity = "1";
                submitBtn.disabled = false;

                // 4. Show Success Message
                showFormResponse("Success! Your message has been sent to SAAV Farm.");
                
                // 5. Clear the form
                contactForm.reset();
            }, 1500);
        });
    }

    /**
     * Helper function to show a custom notification
     */
    function showFormResponse(message) {
        // Create message element
        const responseDiv = document.createElement('div');
        responseDiv.className = 'form-success-msg';
        responseDiv.innerText = message;
        
        // Append to the form container
        const container = document.querySelector('.contact-form-container');
        container.appendChild(responseDiv);

        // Remove after 5 seconds
        setTimeout(() => {
            responseDiv.style.opacity = '0';
            setTimeout(() => responseDiv.remove(), 500);
        }, 5000);
    }
});
/**
 * SAAV Farms Booking Engine
 * Core Logic: Dynamic Pricing, Inventory Shield, & Atomic Reservations
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const bookingForm = document.getElementById('bookingForm');
    const qtyInput = document.getElementById('qtyInput');
    const productSelect = document.getElementById('productSelect');
    const logisticsBtns = document.querySelectorAll('input[name="logistics"]');
    const addressSection = document.getElementById('addressSection');
    const orderDateInput = document.getElementById('orderDate');
    
    // --- Config & Thresholds ---
    const WHOLESALE_QTY = 10;
    const DELIVERY_FEE = 1500;
    const RESERVATION_TIME = 10 * 60; // 10 Minutes in seconds

    /**
     * 1. THE DYNAMIC PRICING ENGINE
     * Calculates totals, applying wholesale discounts and logistics fees.
     */
    function calculateTotal() {
        const selectedOption = productSelect.options[productSelect.selectedIndex];
        const qty = parseInt(qtyInput.value) || 0;
        
        // Data from HTML attributes
        const retailPrice = parseInt(selectedOption.dataset.retail);
        const wholesalePrice = parseInt(selectedOption.dataset.wholesale);
        const stockAvailable = parseInt(selectedOption.dataset.stock);

        // Price Switch Logic
        const isWholesale = qty >= WHOLESALE_QTY;
        const currentPrice = isWholesale ? wholesalePrice : retailPrice;
        
        // Logistics Logic
        const logisticsMode = document.querySelector('input[name="logistics"]:checked').value;
        const logisticsFee = (logisticsMode === 'delivery') ? DELIVERY_FEE : 0;

        const grandTotal = (qty * currentPrice) + logisticsFee;

        // --- 2. THE INVENTORY SHIELD ---
        const shield = document.getElementById('inventoryShield');
        const submitBtn = document.getElementById('submitBtn');
        
        if (qty > stockAvailable) {
            shield.innerText = `⚠️ Inventory Alert: Only ${stockAvailable} items available.`;
            submitBtn.disabled = true;
            submitBtn.style.opacity = "0.5";
        } else {
            shield.innerText = "";
            submitBtn.disabled = false;
            submitBtn.style.opacity = "1";
        }

        // --- 3. UI UPDATES ---
        document.getElementById('sumUnitPrice').innerText = `₦${currentPrice.toLocaleString()}`;
        document.getElementById('sumQty').innerText = qty;
        document.getElementById('sumLogistics').innerText = `₦${logisticsFee.toLocaleString()}`;
        document.getElementById('sumTotal').innerText = `₦${grandTotal.toLocaleString()}`;
        
        // Wholesale Badge Visibility
        const badge = document.getElementById('wholesaleBadge');
        badge.classList.toggle('hidden', !isWholesale);

        // Seasonal Guard Toggle (Example for Chicken)
        const seasonalNotice = document.getElementById('seasonalNotice');
        if (productSelect.value === 'chicken') {
            seasonalNotice.classList.remove('hidden');
        } else {
            seasonalNotice.classList.add('hidden');
        }
    }

    /**
     * 4. ATOMIC RESERVATION TIMER
     * Mimics the "Inventory Hold" mechanism for 10 minutes.
     */
    function startReservationTimer(duration) {
        let timer = duration, minutes, seconds;
        const display = document.getElementById('timer');

        const countdown = setInterval(() => {
            minutes = parseInt(timer / 60, 10);
            seconds = parseInt(timer % 60, 10);

            minutes = minutes < 10 ? "0" + minutes : minutes;
            seconds = seconds < 10 ? "0" + seconds : seconds;

            display.textContent = minutes + ":" + seconds;

            if (--timer < 0) {
                clearInterval(countdown);
                alert("Your session has expired. Inventory has been released.");
                window.location.reload();
            }
        }, 1000);
    }

    // --- Event Listeners ---

    // Quantity Stepper
    document.querySelector('.plus').addEventListener('click', () => {
        qtyInput.value = parseInt(qtyInput.value) + 1;
        calculateTotal();
    });

    document.querySelector('.minus').addEventListener('click', () => {
        if (parseInt(qtyInput.value) > 1) {
            qtyInput.value = parseInt(qtyInput.value) - 1;
            calculateTotal();
        }
    });

    // Inputs
    qtyInput.addEventListener('input', calculateTotal);
    productSelect.addEventListener('change', calculateTotal);
    logisticsBtns.forEach(btn => {
        btn.addEventListener('change', (e) => {
            addressSection.classList.toggle('hidden', e.target.value === 'pickup');
            calculateTotal();
        });
    });

    // --- Initializations ---
    calculateTotal();
    startReservationTimer(RESERVATION_TIME);
});