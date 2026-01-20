/**
 * Dean's BlueWave Services - Main JavaScript
 * Professional Pressure Washing Website
 */

document.addEventListener('DOMContentLoaded', function() {
    // Add preload class to prevent transitions on page load
    document.body.classList.add('preload');

    // Initialize all components
    initNavigation();
    initStickyHeader();
    initSmoothScroll();
    initScrollAnimations();
    initFormValidation();
    initBookingForm();
    initCurrentYear();
    initPhoneFormatting();

    // Remove preload class after brief delay to enable transitions
    setTimeout(function() {
        document.body.classList.remove('preload');
    }, 100);
});

/**
 * Mobile Navigation Toggle
 */
function initNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');

            // Update ARIA attribute
            const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
            navToggle.setAttribute('aria-expanded', !isExpanded);

            // Prevent body scroll when menu is open
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });

        // Close menu when clicking a link
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
                navToggle.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
                navToggle.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            }
        });
    }
}

/**
 * Sticky Header on Scroll
 */
function initStickyHeader() {
    const header = document.getElementById('header');
    const hero = document.querySelector('.hero');

    if (header) {
        // If no hero section (like on blog pages), start with scrolled state
        if (!hero) {
            header.classList.add('scrolled');
        }

        let lastScroll = 0;

        window.addEventListener('scroll', function() {
            const currentScroll = window.pageYOffset;

            // Add scrolled class when past 50px (or always on pages without hero)
            if (currentScroll > 50 || !hero) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }

            lastScroll = currentScroll;
        }, { passive: true });
    }
}

/**
 * Smooth Scrolling for Anchor Links
 */
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');

            // Skip if it's just "#"
            if (href === '#') return;

            const target = document.querySelector(href);

            if (target) {
                e.preventDefault();

                const headerHeight = document.getElementById('header').offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                // Update URL without jumping
                history.pushState(null, null, href);
            }
        });
    });
}

/**
 * Scroll Animations for Elements
 */
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('[data-aos]');

    if (animatedElements.length === 0) return;

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: Unobserve after animation
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(el => {
        observer.observe(el);
    });

    // Also animate service cards and contact cards on scroll (not gallery items)
    const cards = document.querySelectorAll('.service-card, .contact-card');

    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        observer.observe(card);
    });
}

/**
 * Form Validation and Submission
 */
function initFormValidation() {
    const form = document.getElementById('quoteForm');

    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            // Validate at least one service is selected
            const services = form.querySelectorAll('input[name="services"]:checked');

            if (services.length === 0) {
                alert('Please select at least one service.');
                return false;
            }

            // Basic phone validation
            const phone = form.querySelector('#phone');
            if (phone && phone.value) {
                const phoneRegex = /^[\d\s\-\(\)\.+]+$/;
                if (!phoneRegex.test(phone.value)) {
                    alert('Please enter a valid phone number.');
                    phone.focus();
                    return false;
                }
            }

            // Show loading state on button
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.textContent = 'Sending...';
                submitBtn.disabled = true;
            }

            // Submit form data via fetch
            const formData = new FormData(form);

            fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => {
                if (response.ok) {
                    // Show success modal
                    showContactConfirmation();
                    form.reset();
                } else {
                    throw new Error('Form submission failed');
                }
            })
            .catch(error => {
                alert('There was an error sending your message. Please try again or call us at 667-435-1130.');
                console.error('Error:', error);
            })
            .finally(() => {
                if (submitBtn) {
                    submitBtn.textContent = 'Request Your Free Quote';
                    submitBtn.disabled = false;
                }
            });
        });

        // Add input animations
        const inputs = form.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.addEventListener('focus', function() {
                this.parentElement.classList.add('focused');
            });

            input.addEventListener('blur', function() {
                this.parentElement.classList.remove('focused');
                if (this.value) {
                    this.parentElement.classList.add('filled');
                } else {
                    this.parentElement.classList.remove('filled');
                }
            });
        });
    }
}

/**
 * Booking Form Initialization
 */
function initBookingForm() {
    const bookingForm = document.getElementById('bookingForm');
    const dateInput = document.getElementById('booking-date');
    const bookingPhoneInput = document.getElementById('booking-phone');

    if (dateInput) {
        // Set minimum date to today
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        dateInput.setAttribute('min', todayStr);

        // Set maximum date to 3 months from now
        const maxDate = new Date();
        maxDate.setMonth(maxDate.getMonth() + 3);
        dateInput.setAttribute('max', maxDate.toISOString().split('T')[0]);

        // Date validation - we now operate 7 days a week
        dateInput.addEventListener('change', function() {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const selectedDate = new Date(this.value);

            // Don't allow past dates
            if (selectedDate < today) {
                alert('Please select a future date.');
                this.value = '';
            }
        });
    }

    // Phone formatting for booking form
    if (bookingPhoneInput) {
        bookingPhoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');

            if (value.length > 0) {
                if (value.length <= 3) {
                    value = `(${value}`;
                } else if (value.length <= 6) {
                    value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
                } else {
                    value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6, 10)}`;
                }
            }

            e.target.value = value;
        });
    }

    if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Show loading state
            const submitBtn = bookingForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin"><circle cx="12" cy="12" r="10"></circle></svg> Booking...';
                submitBtn.disabled = true;
            }

            // Submit form data via fetch
            const formData = new FormData(bookingForm);

            fetch(bookingForm.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => {
                if (response.ok) {
                    // Show success modal
                    showBookingConfirmation();
                    bookingForm.reset();
                } else {
                    throw new Error('Form submission failed');
                }
            })
            .catch(error => {
                alert('There was an error submitting your booking. Please try again or call us at 667-435-1130.');
                console.error('Error:', error);
            })
            .finally(() => {
                if (submitBtn) {
                    submitBtn.innerHTML = 'Book Appointment';
                    submitBtn.disabled = false;
                }
            });
        });
    }
}

/**
 * Show Booking Confirmation Modal
 */
function showBookingConfirmation() {
    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.className = 'confirmation-overlay';
    overlay.innerHTML = `
        <div class="confirmation-modal">
            <div class="confirmation-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
            </div>
            <h3>Booking Request Sent!</h3>
            <p>Thank you for your booking request. We'll contact you within 24 hours to confirm your appointment.</p>
            <button class="btn btn-primary" onclick="closeBookingConfirmation()">OK</button>
        </div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    // Close on overlay click
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            closeBookingConfirmation();
        }
    });
}

function closeBookingConfirmation() {
    const overlay = document.querySelector('.confirmation-overlay');
    if (overlay) {
        overlay.remove();
        document.body.style.overflow = '';
    }
}

/**
 * Show Contact Form Confirmation Modal
 */
function showContactConfirmation() {
    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.className = 'confirmation-overlay';
    overlay.innerHTML = `
        <div class="confirmation-modal">
            <div class="confirmation-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
            </div>
            <h3>Message Sent!</h3>
            <p>Thank you for reaching out. We'll get back to you within 24 hours.</p>
            <button class="btn btn-primary" onclick="closeBookingConfirmation()">OK</button>
        </div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    // Close on overlay click
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            closeBookingConfirmation();
        }
    });
}

/**
 * Phone Number Formatting
 */
function initPhoneFormatting() {
    const phoneInput = document.getElementById('phone');

    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');

            if (value.length > 0) {
                if (value.length <= 3) {
                    value = `(${value}`;
                } else if (value.length <= 6) {
                    value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
                } else {
                    value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6, 10)}`;
                }
            }

            e.target.value = value;
        });
    }
}

/**
 * Success Modal Functions
 */
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        // Focus the close button for accessibility
        const closeBtn = modal.querySelector('button');
        if (closeBtn) closeBtn.focus();
    }
}

function closeModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }
}

// Close modal on escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    const modal = document.getElementById('successModal');
    if (modal && e.target === modal) {
        closeModal();
    }
});

/**
 * Update Current Year in Footer
 */
function initCurrentYear() {
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
}

/**
 * Lazy Loading Images (Native Support Check)
 */
if ('loading' in HTMLImageElement.prototype) {
    // Native lazy loading supported
    const images = document.querySelectorAll('img[loading="lazy"]');
    images.forEach(img => {
        img.src = img.src;
    });
} else {
    // Fallback for older browsers
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/lazysizes/5.3.2/lazysizes.min.js';
    script.integrity = 'sha512-q583ppKrCRc7N5O0n2nzUiJ+suUv7Et1JGels4bXOaMFQcamPk9HjdUknZuuFjBNs7tsMuadge5k9RzdmO+1GQ==';
    script.crossOrigin = 'anonymous';
    document.body.appendChild(script);
}

/**
 * Service Worker Registration (for PWA support in the future)
 */
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // Uncomment when service worker is ready
        // navigator.serviceWorker.register('/sw.js');
    });
}

/**
 * Analytics Event Tracking (placeholder)
 * Add your analytics tracking code here
 */
function trackEvent(category, action, label) {
    // Google Analytics 4
    if (typeof gtag !== 'undefined') {
        gtag('event', action, {
            'event_category': category,
            'event_label': label
        });
    }

    // Console log for debugging
    console.log(`Event: ${category} - ${action} - ${label}`);
}

// Track CTA button clicks
document.querySelectorAll('.btn-primary, .hero-phone').forEach(btn => {
    btn.addEventListener('click', function() {
        const label = this.textContent.trim() || this.getAttribute('aria-label');
        trackEvent('CTA', 'click', label);
    });
});

// Track service card clicks
document.querySelectorAll('.service-link').forEach(link => {
    link.addEventListener('click', function() {
        const service = this.closest('.service-card').querySelector('h3').textContent;
        trackEvent('Service', 'quote_request', service);
    });
});

// Track phone calls
document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', function() {
        trackEvent('Contact', 'phone_call', this.textContent.trim());
    });
});

// Track email clicks
document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
    link.addEventListener('click', function() {
        trackEvent('Contact', 'email_click', 'email');
    });
});
