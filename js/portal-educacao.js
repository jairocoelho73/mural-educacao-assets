/* ==========================================
   MURAL DIGITAL - NAVEGACAO
   Versao 1.0
   ========================================== */

(function () {

    function iniciarMenu() {

        const menu = document.querySelector('.sme-nav');
        const botao = document.querySelector('.sme-nav-toggle');
        const links = document.querySelector('.sme-nav-links');

        if (!menu || !botao || !links) return;

        botao.addEventListener('click', function () {

            const aberto = links.classList.toggle('sme-nav-aberto');

            botao.setAttribute('aria-expanded', String(aberto));

        });

        links.querySelectorAll('a').forEach(function (link) {

            link.addEventListener('click', function () {

                links.classList.remove('sme-nav-aberto');
                botao.setAttribute('aria-expanded', 'false');

            });

        });

        document.addEventListener('keydown', function (event) {

            if (event.key === 'Escape') {

                links.classList.remove('sme-nav-aberto');
                botao.setAttribute('aria-expanded', 'false');

            }

        });

        function atualizarMenu() {

            menu.classList.toggle(
                'sme-nav-rolagem',
                window.scrollY > 30
            );

        }

        window.addEventListener('scroll', atualizarMenu, {
            passive: true
        });

        atualizarMenu();

    }

    if (document.readyState === 'loading') {

        document.addEventListener('DOMContentLoaded', iniciarMenu);

    } else {

        iniciarMenu();

    }

})();
