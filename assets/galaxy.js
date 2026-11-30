document.addEventListener('DOMContentLoaded', function () {
    const galaxy = document.getElementById('galaxy');
    if (!galaxy) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function createStars() {
        for (let i = 0; i < 150; i++) {
            const star = document.createElement('div');
            star.className = 'star';

            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';

            const size = Math.random() * 3 + 1;
            star.style.width = size + 'px';
            star.style.height = size + 'px';

            star.style.animationDelay = Math.random() * 3 + 's';

            const colors = ['#FFFFFF', '#E8E8FF', '#FFE8FF'];
            star.style.background = colors[Math.floor(Math.random() * colors.length)];

            galaxy.appendChild(star);
        }
    }

    function createShootingStar() {
        const shootingStar = document.createElement('div');
        shootingStar.className = 'shooting-star';

        shootingStar.style.left = Math.random() * 50 + '%';
        shootingStar.style.top = Math.random() * 50 + '%';

        shootingStar.style.animationDelay = Math.random() * 5 + 's';
        shootingStar.style.animationDuration = (Math.random() * 2 + 2) + 's';

        const width = Math.random() * 100 + 50;
        shootingStar.style.width = width + 'px';

        galaxy.appendChild(shootingStar);

        setTimeout(() => shootingStar.remove(), 5000);
    }

    function createNebula() {
        const nebula = document.createElement('div');
        nebula.className = 'nebula';

        nebula.style.left = Math.random() * 80 + '%';
        nebula.style.top = Math.random() * 80 + '%';

        const size = Math.random() * 200 + 100;
        nebula.style.width = size + 'px';
        nebula.style.height = size + 'px';

        const colors = [
            'radial-gradient(circle, rgba(187, 134, 252, 0.3) 0%, transparent 70%)',
            'radial-gradient(circle, rgba(3, 218, 198, 0.3) 0%, transparent 70%)',
            'radial-gradient(circle, rgba(255, 182, 193, 0.3) 0%, transparent 70%)'
        ];
        nebula.style.background = colors[Math.floor(Math.random() * colors.length)];

        nebula.style.animationDelay = Math.random() * 10 + 's';
        nebula.style.animationDuration = (Math.random() * 10 + 15) + 's';

        galaxy.appendChild(nebula);
    }

    function createConstellation() {
        const line = document.createElement('div');
        line.className = 'constellation-line';

        line.style.left = Math.random() * 80 + '%';
        line.style.top = Math.random() * 80 + '%';
        line.style.width = Math.random() * 100 + 50 + 'px';
        line.style.transform = `rotate(${Math.random() * 360}deg)`;

        line.style.animationDelay = Math.random() * 4 + 's';

        galaxy.appendChild(line);
    }

    createStars();
    createNebula();
    createNebula();
    createConstellation();
    createConstellation();

    if (!prefersReducedMotion) {
        setInterval(createShootingStar, 3000);

        setInterval(() => {
            if (galaxy.querySelectorAll('.nebula').length < 4) {
                createNebula();
            }
        }, 15000);
    }
});
