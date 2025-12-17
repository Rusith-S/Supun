// Projects: Show More / Show Less (reveal 3 at a time)
const seeMoreBtn = document.getElementById('seeMoreBtn');
const showLessBtn = document.getElementById('showLessBtn2');
const workItems = Array.from(document.querySelectorAll('#portfolio .work'));
let visibleCount = 3;
const PROJECT_BATCH = 3;

function updateProjectButtons() {
    if (!seeMoreBtn || !showLessBtn) return;
    if (visibleCount >= workItems.length) {
        seeMoreBtn.style.display = 'none';
        showLessBtn.style.display = 'inline-block';
    } else {
        seeMoreBtn.style.display = 'inline-block';
        showLessBtn.style.display = 'none';
    }
}

function initProjectVisibility() {
    workItems.forEach((w, i) => {
        if (w.style.display === 'none') {
            w.classList.add('hidden');
            w.style.display = '';
        }
        if (i < visibleCount) {
            w.classList.remove('hidden');
            w.setAttribute('aria-hidden', 'false');
        } else {
            w.classList.add('hidden');
            w.setAttribute('aria-hidden', 'true');
        }
    });
    updateProjectButtons();
}

seeMoreBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    const next = Math.min(visibleCount + PROJECT_BATCH, workItems.length);
    for (let i = visibleCount; i < next; i++) {
        const w = workItems[i];
        w.classList.remove('hidden');
        w.setAttribute('aria-hidden', 'false');
    }
    visibleCount = next;
    updateProjectButtons();
    if (visibleCount - PROJECT_BATCH < workItems.length) {
        const firstNew = workItems[Math.max(0, visibleCount - PROJECT_BATCH)];
        firstNew?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
});

showLessBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    for (let i = PROJECT_BATCH; i < workItems.length; i++) {
        const w = workItems[i];
        w.classList.add('hidden');
        w.setAttribute('aria-hidden', 'true');
    }
    visibleCount = PROJECT_BATCH;
    updateProjectButtons();
    document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// Initialize when this script loads (index.html places scripts at the end)
initProjectVisibility();
