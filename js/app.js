const VISTAS = {
    inicio: './parts/inicio.html',
    servicios: './parts/servicios.html',
    soluciones: './parts/soluciones.html',
    proyectos: './parts/proyectos.html',
    nosotros: './parts/nosotros.html',
    faq: './parts/faq.html',
    contacto: './parts/contacto.html'
};

async function cargarFragmento(idContenedor, ruta) {
    const el = document.getElementById(idContenedor);
    if (!el) return;
    try {
        const resp = await fetch(ruta);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        el.innerHTML = await resp.text();
    } catch (err) {
        console.error('Error cargando fragmento:', ruta, err);
    }
}

async function navegar(vista, ancla = null) {
    const clave = VISTAS[vista] ? vista : 'inicio';
    await cargarFragmento('contenido', VISTAS[clave]);

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.vista === clave);
    });

    const navMenu = document.getElementById('nav-principal');
    if (navMenu) navMenu.classList.remove('open');

    if (ancla) {
        const target = document.getElementById(ancla);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
            return;
        }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    inicializarEventosVista(clave);
}

function inicializarEventosVista(vista) {
    if (vista === 'contacto') {
        const form = document.getElementById('form-cotizacion');
        const msg = document.getElementById('form-feedback');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                msg.style.display = 'block';
                form.reset();
            });
        }
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    await Promise.all([
        cargarFragmento('encabezado', './parts/encabezado.html'),
        cargarFragmento('pie', './parts/pie.html')
    ]);

    const btnMovil = document.getElementById('btn-menu-movil');
    if (btnMovil) {
        btnMovil.addEventListener('click', () => {
            const nav = document.getElementById('nav-principal');
            const abierto = nav.classList.toggle('open');
            btnMovil.setAttribute('aria-expanded', abierto);
        });
    }

    document.body.addEventListener('click', (e) => {
        const enlace = e.target.closest('[data-vista]');
        if (!enlace) return;
        e.preventDefault();
        const vista = enlace.dataset.vista;
        const href = enlace.getAttribute('href') || '';
        const ancla = href.includes('#') && !href.startsWith('#/') ? href.split('#')[1] : (href.split('#')[2] || null);
        window.location.hash = `#/${vista}${ancla ? '#' + ancla : ''}`;
        navegar(vista, ancla);
    });

    const hashInicial = window.location.hash.replace('#/', '');
    const [vistaInicial, anclaInicial] = hashInicial.split('#');
    await navegar(vistaInicial || 'inicio', anclaInicial || null);
});