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

// Usamos DOMContentLoaded para asegurar que el HTML ya cargó antes de ejecutar el script
document.addEventListener('DOMContentLoaded', function() {
    
    const fileInput = document.getElementById('adjuntos');
    const fileNameDisplay = document.getElementById('file-name');

    // Verificamos que los elementos existan para evitar errores en otras páginas
    if (fileInput && fileNameDisplay) {
        fileInput.addEventListener('change', function() {
            if (this.files && this.files.length > 0) {
                // Si es un solo archivo, pone el nombre. Si son varios, pone la cantidad.
                const text = this.files.length === 1 
                    ? this.files[0].name 
                    : this.files.length + " archivos seleccionados";
                fileNameDisplay.textContent = text;
            } else {
                fileNameDisplay.textContent = "Sin archivos seleccionados";
            }
        });
    }
});

// 1. VALIDACIÓN DE CAMPOS (Solo letras en nombre, solo números en teléfono)
document.addEventListener('input', function(event) {
  if (event.target && event.target.id === 'nombre') {
    const regexLetras = /[^a-zA-ZñÑáéíóúÁÉÍÓÚ\s]/g;
    event.target.value = event.target.value.replace(regexLetras, '');
  }

  if (event.target && event.target.id === 'telefono') {
    event.target.value = event.target.value.replace(/\D/g, '');
  }
});

// 2. MOSTRAR NOMBRE DEL ARCHIVO
window.actualizarNombreArchivo = function(input) {
  const fileNameDisplay = document.getElementById('file-name');

  if (!fileNameDisplay) {
    console.error("No se encontró el elemento file-name");
    return;
  }

  if (input.files && input.files.length > 0) {
    if (input.files.length === 1) {
      fileNameDisplay.textContent = `Archivo: ${input.files[0].name}`;
    } else {
      fileNameDisplay.textContent = `${input.files.length} archivos seleccionados`;
    }
  } else {
    fileNameDisplay.textContent = 'Sin archivos seleccionados';
  }
}

// 3. ENVÍO DEL FORMULARIO
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-cotizacion');
  const feedback = document.getElementById('form-feedback');

  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      console.log("Formulario enviado correctamente");
      form.style.display = 'none';
      if (feedback) {
        feedback.style.display = 'block';
      }
    });
  }
});