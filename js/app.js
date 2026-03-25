
// Global App Logic for GLV Logistics
document.addEventListener('DOMContentLoaded', () => {
    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(10, 10, 10, 0.95)';
            navbar.style.height = '80px';
            navbar.style.borderBottomColor = 'var(--border-gold)';
        } else {
            navbar.style.background = 'rgba(10, 10, 10, 0.8)';
            navbar.style.height = '90px';
            navbar.style.borderBottomColor = 'var(--glass-border)';
        }
    });

    // Simple active link handling if not set manually
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });

    console.log("GLV Logistics System Initialized");
});
