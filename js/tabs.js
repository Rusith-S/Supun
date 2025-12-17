// Tabs and certifications toggle
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');

tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        const targetTab = button.getAttribute('data-tab');
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabPanes.forEach(pane => pane.classList.remove('active'));
        button.classList.add('active');
        document.getElementById(targetTab)?.classList.add('active');
    });
});

// Certifications show more/less (if present)
const certToggle = document.getElementById('certToggle');
const hiddenCerts = document.querySelectorAll('.hidden-cert');
let certsExpanded = false;

if (certToggle) {
    certToggle.addEventListener('click', () => {
        certsExpanded = !certsExpanded;
        hiddenCerts.forEach(cert => {
            cert.style.display = certsExpanded ? 'flex' : 'none';
        });
        certToggle.textContent = certsExpanded ? 'Show Less' : 'Show More';
    });
}
