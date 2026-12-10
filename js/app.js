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
    
    // SE ELIMINÓ LA LLAMADA A inicializarEventosVista PARA EVITAR EL BLOQUEO DEL FORMULARIO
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

// GESTIÓN DE ARCHIVOS Y NOMBRES
document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('adjuntos');
    const fileNameDisplay = document.getElementById('file-name');

    if (fileInput && fileNameDisplay) {
        fileInput.addEventListener('change', function() {
            if (this.files && this.files.length > 0) {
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

window.actualizarNombreArchivo = function(input) {
  const fileNameDisplay = document.getElementById('file-name');
  if (!fileNameDisplay) return;

  if (input.files && input.files.length > 0) {
    fileNameDisplay.textContent = input.files.length === 1 
        ? `Archivo: ${input.files[0].name}` 
        : `${input.files.length} archivos seleccionados`;
  } else {
    fileNameDisplay.textContent = 'Sin archivos seleccionados';
  }
}

// VALIDACIÓN DE CAMPOS
document.addEventListener('input', function(event) {
  if (event.target && event.target.id === 'nombre') {
    const regexLetras = /[^a-zA-ZñÑáéíóúÁÉÍÓÚ\s]/g;
    event.target.value = event.target.value.replace(regexLetras, '');
  }

  if (event.target && event.target.id === 'telefono') {
    event.target.value = event.target.value.replace(/\D/g, '');
  }
});

// ENVÍO DEL FORMULARIO (MÉTODO AJAX PARA EVITAR REDIRECCIÓN)
document.addEventListener('DOMContentLoaded', () => {
  const checkFormInterval = setInterval(() => {
    const form = document.getElementById('form-cotizacion');
    if (form) {
      clearInterval(checkFormInterval);
      
      form.addEventListener('submit', async function(e) {
        e.preventDefault(); // <--- ESTO evita que la página se recargue o redireccione

        const btn = form.querySelector('button');
        const feedback = document.getElementById('form-feedback');
        
        // Bloquear botón y mostrar estado de envío
        if (btn) {
            btn.textContent = "Enviando solicitud...";
            btn.disabled = true;
        }

        // Recolectar datos del formulario (incluyendo archivos)
        const formData = new FormData(form);

        try {
            const response = await fetch("https://formspree.io/f/maejqpnk", {
                method: "POST",
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                // CASO ÉXITO: Limpiar formulario y mostrar mensaje
                form.reset(); 
                document.getElementById('file-name').textContent = "Sin archivos seleccionados";
                
                feedback.style.display = "block";
                feedback.style.color = "#28a745"; // Color verde
                feedback.textContent = "Solicitud registrada. Nuestro equipo técnico revisará los datos y te contactará a la brevedad.";
            } else {
                throw new Error('Error en el servidor');
            }
        } catch (error) {
            // CASO ERROR: Mensaje de error y alternativa de WhatsApp
            console.error('Error enviando formulario:', error);
            feedback.style.display = "block";
            feedback.style.color = "#dc3545"; // Color rojo
            feedback.innerHTML = `Ocurrió un error ajeno al sitio web. Por favor, contáctanos directamente por <a href="https://wa.me/525623776382" target="_blank" style="color: inherit; font-weight: bold; text-decoration: underline;">WhatsApp aquí</a>.`;
        } finally {
            // Reactivar botón
            if (btn) {
                btn.textContent = "Enviar solicitud de cotización";
                btn.disabled = false;
            }
        }
      });
    }
  }, 500);
});