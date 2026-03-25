// components/header-nav/header-nav.js
document.addEventListener('DOMContentLoaded', () => {
    const currentPage = window.location.pathname.split('/').pop().replace('.html', '');
    const navLinks = document.querySelectorAll('.header-nav__link');

    navLinks.forEach(link => {
        link.classList.remove('header-nav__link--active');
        const linkPage = link.getAttribute('data-page');
        
        // Handle index.html (Login) redirecting to dashboard.html 
        // if user is logged in, but for pure HTML/CSS, we match filenames.
        if (linkPage === currentPage) {
            link.classList.add('header-nav__link--active');
        }
    });
});