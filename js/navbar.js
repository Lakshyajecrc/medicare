// Dynamically load the common navbar into the #navbar div

document.addEventListener('DOMContentLoaded', function() {
    const navbarContainer = document.getElementById('navbar');
    if (navbarContainer) {
        fetch('./common/navbar.html')
            .then(response => response.text())
            .then(html => {
                navbarContainer.innerHTML = html;
            })
            .catch(err => {
                console.error('Failed to load navbar:', err);
            });
    }
});
