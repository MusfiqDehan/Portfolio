// Theme Toggle Functionality
function toggleTheme() {
    const body = document.body;
    const themeIcon = document.getElementById('theme-icon');
    const currentTheme = body.getAttribute('data-theme');

    // Add smooth transition class
    body.style.transition = 'background-color 0.5s ease, color 0.5s ease';

    if (currentTheme === 'light') {
        body.setAttribute('data-theme', 'dark');
        themeIcon.className = 'fas fa-sun';
        localStorage.setItem('theme', 'dark');
    } else {
        body.setAttribute('data-theme', 'light');
        themeIcon.className = 'fas fa-moon';
        localStorage.setItem('theme', 'light');
    }
}

// Mobile Contact Info Toggle
function toggleMobileContactInfo() {
    const contactInfo = document.getElementById('mobileContactInfo');
    const toggleBtn = document.querySelector('.mobile-info-toggle');
    const toggleIcon = document.getElementById('mobile-toggle-icon');
    
    contactInfo.classList.toggle('show');
    toggleBtn.classList.toggle('active');
}

// Load saved theme on page load
document.addEventListener('DOMContentLoaded', function () {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const themeIcon = document.getElementById('theme-icon');

    document.body.setAttribute('data-theme', savedTheme);

    if (savedTheme === 'dark') {
        themeIcon.className = 'fas fa-sun';
    } else {
        themeIcon.className = 'fas fa-moon';
    }

    // Initialize smooth reveal animations
    initScrollAnimations();
    
    // Add stagger animation to skill items
    addStaggerAnimation('.skill-item', 100);
    addStaggerAnimation('.service-item', 100);
    addStaggerAnimation('.projects-item', 150);
    addStaggerAnimation('.blog-item', 150);
});

// Carousel functionality
let slideIndex = 1;
let slideInterval;

function hydrateHeroPicture(pictureEl) {
    if (!pictureEl) return;
    if (pictureEl.dataset.loaded === 'true') return;

    pictureEl.querySelectorAll('source[data-srcset]').forEach(source => {
        if (!source.srcset) {
            source.srcset = source.dataset.srcset;
        }
    });

    const img = pictureEl.querySelector('img');
    if (img) {
        if (!img.srcset && img.dataset.srcset) {
            img.srcset = img.dataset.srcset;
        }
        if (img.dataset.src) {
            img.src = img.dataset.src;
        }
    }

    pictureEl.dataset.loaded = 'true';
}

function loadHeroSlideMedia(slideEl) {
    if (!slideEl) return;
    const pictureEl = slideEl.querySelector('picture.hero-picture');
    hydrateHeroPicture(pictureEl);
}

function scheduleNextHeroSlidePrefetch() {
    const slides = document.getElementsByClassName("carousel-slide");
    if (!slides || slides.length === 0) return;
    const nextIndex = slideIndex % slides.length;
    const nextSlideEl = slides[nextIndex];

    const run = () => loadHeroSlideMedia(nextSlideEl);
    if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(run, { timeout: 1500 });
    } else {
        setTimeout(run, 600);
    }
}

function showSlides(n) {
    let slides = document.getElementsByClassName("carousel-slide");
    let dots = document.getElementsByClassName("carousel-dot");

    // Guard: exit if no slides exist (vCard layout)
    if (!slides || slides.length === 0) return;

    if (n > slides.length) { slideIndex = 1 }
    if (n < 1) { slideIndex = slides.length }

    for (let i = 0; i < slides.length; i++) {
        slides[i].classList.remove("active");
    }

    for (let i = 0; i < dots.length; i++) {
        dots[i].classList.remove("active");
    }

    slides[slideIndex - 1].classList.add("active");
    dots[slideIndex - 1].classList.add("active");

    // Performance: only load the active slide media (and prefetch the next one).
    loadHeroSlideMedia(slides[slideIndex - 1]);
    scheduleNextHeroSlidePrefetch();
}

function currentSlide(n) {
    clearInterval(slideInterval);
    showSlides(slideIndex = n);
    startAutoSlide();
}

function nextSlide() {
    showSlides(slideIndex += 1);
}

function startAutoSlide() {
    slideInterval = setInterval(nextSlide, 4000);
}

document.addEventListener('DOMContentLoaded', function () {
    showSlides(slideIndex);
    startAutoSlide();
});

function toggleMobileMenu() {
    const header = document.getElementById('header');
    const mainContent = document.getElementById('mainContent');

    header.classList.toggle('mobile-visible');
    header.classList.toggle('mobile-hidden');
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link, .desktop-nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').replace('#', '');
            
            // Switch to the target section (tab-like behavior)
            switchSection(targetId);

            // Update active state for all nav types
            document.querySelectorAll('.nav-link, .mobile-nav-link, .desktop-nav-link').forEach(l => l.classList.remove('active'));
            
            // Add active class to all links with same section
            document.querySelectorAll(`[data-section="${targetId}"]`).forEach(l => l.classList.add('active'));
            document.querySelectorAll(`[href="#${targetId}"]`).forEach(l => l.classList.add('active'));

            if (window.innerWidth <= 768) {
                const header = document.getElementById('header');
                if (header) {
                    header.classList.remove('mobile-visible');
                    header.classList.add('mobile-hidden');
                }
            }
        });
    });
}

// Switch between sections (tab-like content switching)
function switchSection(sectionId) {
    const sections = document.querySelectorAll('.card-section');
    const targetSection = document.getElementById(sectionId);
    
    if (!targetSection) return;
    
    // Hide all sections with fade out
    sections.forEach(section => {
        if (section.classList.contains('active')) {
            section.classList.remove('active');
            section.classList.add('fade-out');
        }
    });
    
    // Show target section with fade in after a brief delay
    setTimeout(() => {
        sections.forEach(section => {
            section.classList.remove('fade-out');
        });
        targetSection.classList.add('active');
        
        // Animate progress bars if switching to skills section
        if (sectionId === 'skills') {
            animateProgressBars();
        }
        
        // Scroll to top of content card
        const contentCard = document.querySelector('.content-card');
        if (contentCard) {
            contentCard.scrollTop = 0;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 150);
}

// Animate progress bars in skills section
function animateProgressBars() {
    const progressBars = document.querySelectorAll('.progress-fill-vcard');
    progressBars.forEach((bar, index) => {
        const width = bar.getAttribute('data-width');
        bar.style.width = '0%';
        setTimeout(() => {
            bar.style.width = width;
        }, 100 + (index * 100));
    });
}

// Initialize vCard filter buttons
function setupVCardFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn-vcard');
    const projectItems = document.querySelectorAll('.project-item-vcard');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Filter projects
            projectItems.forEach(item => {
                const categories = item.getAttribute('data-category').split(' ');
                if (filter === 'all' || categories.includes(filter)) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', function() {
    setupVCardFilters();

    document.querySelectorAll('.project-item-vcard[data-modal]').forEach(item => {
        item.addEventListener('click', function(e) {
            if (e.target.closest('a[href]') && !e.target.closest('a.project-link-vcard')) {
                return;
            }
            e.preventDefault();
            const modalId = this.getAttribute('data-modal');
            if (modalId) {
                openModal(modalId);
            }
        });
    });
});

setupNavigation();

function updateScrollProgress() {
    const scrollProgress = document.getElementById('scrollProgress');
    const scrollTop = window.pageYOffset;
    const docHeight = document.body.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    scrollProgress.style.width = scrollPercent + '%';
}

window.addEventListener('scroll', updateScrollProgress);

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');

            const progressBars = entry.target.querySelectorAll('.progress-fill');
            progressBars.forEach(bar => {
                const width = bar.getAttribute('data-width');
                setTimeout(() => {
                    bar.style.width = width;
                }, 500);
            });
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-in').forEach(el => {
    observer.observe(el);
});

// Separate projects Filter Functionality
document.querySelectorAll('.projects-filter-btn').forEach(btn => {
    btn.addEventListener('click', function () {
        const filter = this.getAttribute('data-filter');

        document.querySelectorAll('.projects-filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        document.querySelectorAll('.projects-item').forEach(item => {
            const category = item.getAttribute('data-category');

            if (filter === 'all' || category === filter) {
                item.style.display = 'block';
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                }, 100);
            } else {
                item.style.opacity = '0';
                item.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    item.style.display = 'none';
                }, 300);
            }
        });
    });
});

// Separate Blog Filter Functionality
document.querySelectorAll('.blog-filter-btn').forEach(btn => {
    btn.addEventListener('click', function () {
        const filter = this.getAttribute('data-filter');

        document.querySelectorAll('.blog-filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        document.querySelectorAll('.blog-item').forEach(item => {
            const category = item.getAttribute('data-category');

            if (filter === 'all' || category === filter) {
                item.style.display = 'block';
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                }, 100);
            } else {
                item.style.opacity = '0';
                item.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    item.style.display = 'none';
                }, 300);
            }
        });
    });
});

function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData);

    alert('Thank you for your message! I will get back to you soon.');
    event.target.reset();
}

function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.innerHTML = '';

    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }

    type();
}

window.addEventListener('load', function () {
    const heroTitle = document.querySelector('.hero h1');
    if (heroTitle) {
        typeWriter(heroTitle, "I'm Md. Musfiqur Rahaman", 150);
    }
});

window.addEventListener('resize', function () {
    if (window.innerWidth > 768) {
        const header = document.getElementById('header');
        const mainContent = document.getElementById('mainContent');
        header.classList.remove('mobile-visible', 'mobile-hidden');
        mainContent.classList.remove('full-width');
    }

    // If the breakpoint changes, swap hero images to the appropriate size.
    loadActiveAndNextHeroSlideBackgrounds();
});

function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    document.body.style.overflow = 'auto';
}

window.onclick = function (event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

document.addEventListener('click', function (e) {
    if (e.target.classList.contains('close')) {
        e.target.closest('.modal').style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal[style*="block"]');
        if (openModal) {
            openModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }
});

// ===== Enhanced Scroll Animations =====
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.fade-in, .skill-item, .service-item, .projects-item, .blog-item, .contact-item, .timeline-item');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    });
}

// Stagger animation helper
function addStaggerAnimation(selector, delay) {
    const elements = document.querySelectorAll(selector);
    elements.forEach((el, index) => {
        el.style.transitionDelay = `${index * delay}ms`;
    });
}

// Enhanced Intersection Observer for scroll animations
const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            
            // Animate progress bars within the element
            const progressBars = entry.target.querySelectorAll('.progress-fill');
            progressBars.forEach(bar => {
                const width = bar.getAttribute('data-width');
                setTimeout(() => {
                    bar.style.width = width;
                }, 300);
            });
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

// Observe elements after DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    const elementsToAnimate = document.querySelectorAll('.fade-in, .skill-item, .service-item, .projects-item, .blog-item, .contact-item, .timeline-item');
    elementsToAnimate.forEach(el => scrollObserver.observe(el));
});

// Smooth parallax effect for hero section
window.addEventListener('scroll', function() {
    const hero = document.querySelector('.hero-content');
    if (hero && window.innerWidth > 768) {
        const scrolled = window.pageYOffset;
        const rate = scrolled * 0.3;
        hero.style.transform = `translateY(${rate}px)`;
        hero.style.opacity = 1 - (scrolled * 0.002);
    }
});

// Add cursor glow effect
function initCursorEffect() {
    if (window.innerWidth <= 768) return;
    
    const cursor = document.createElement('div');
    cursor.className = 'cursor-glow';
    cursor.style.cssText = `
        position: fixed;
        width: 300px;
        height: 300px;
        background: radial-gradient(circle, rgba(var(--accent-rgb), 0.08) 0%, transparent 70%);
        border-radius: 50%;
        pointer-events: none;
        z-index: -1;
        transform: translate(-50%, -50%);
        transition: opacity 0.3s ease;
    `;
    document.body.appendChild(cursor);
    
    document.addEventListener('mousemove', (e) => {
        requestAnimationFrame(() => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });
    });
}

document.addEventListener('DOMContentLoaded', initCursorEffect);

// Magnetic button effect for CTAs
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('mousemove', function(e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        this.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });
    
    btn.addEventListener('mouseleave', function() {
        this.style.transform = 'translate(0, 0)';
    });
});

// Add ripple effect to buttons and cards
function createRipple(event) {
    const element = event.currentTarget;
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
    `;
    
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 600);
}

// Add ripple animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Apply ripple to interactive elements
document.querySelectorAll('.btn, .projects-filter-btn, .blog-filter-btn, .nav-menu a').forEach(el => {
    el.addEventListener('click', createRipple);
});