// components/ai-coach-tabs/ai-coach-tabs.js

document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.tab-interface__tab');
    const contents = document.querySelectorAll('.tab-interface__content');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetId = tab.getAttribute('data-tab');

            // 1. Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('tab-interface__tab--active'));

            // 2. Add active class to the clicked tab
            tab.classList.add('tab-interface__tab--active');

            // 3. Hide all content areas
            contents.forEach(c => c.classList.remove('tab-interface__content--active'));

            // 4. Show the target content area
            const targetContent = document.getElementById(targetId);
            if (targetContent) {
                targetContent.classList.add('tab-interface__content--active');
            }
        });
    });
});