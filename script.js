document.addEventListener("DOMContentLoaded", () => {
    const visor = document.getElementById("visor");
    const camara = document.getElementById("camara");

    // Filtro SVG de onda acuosa
    const turbulenciaAgua = document.getElementById("turbulencia-agua");

    // Escenarios
    const escenarioHabitacion = document.getElementById("escenario-habitacion");
    const escenarioBanos = document.getElementById("escenario-banos");
    const escenarioBosque = document.getElementById("escenario-bosque");
    const escenarioColmena = document.getElementById("escenario-colmena");

    // Elementos Habitación
    const cuartoFondo1 = document.getElementById("cuarto-fondo-1");
    const cuartoFondo2 = document.getElementById("cuarto-fondo-2");
    const cuartoFondo3 = document.getElementById("cuarto-fondo-3");
    const cuartoFondo4 = document.getElementById("cuarto-fondo-4");
    const canvasBrillos = document.getElementById("canvas-brillos");
    const ctxBrillos = canvasBrillos.getContext("2d");
    const veloOscuro = document.getElementById("velo-oscuro");

    const cobija = document.getElementById("cobija");
    const sombra = document.getElementById("sombra");
    const sombraAcostada = document.getElementById("sombra-acostada");
    const cajaTextoHabitacion = document.getElementById("caja-texto-habitacion");

    const nube = document.getElementById("nube");
    const palabraBendita = document.getElementById("palabra-bendita");
    const palabraIlusion = document.getElementById("palabra-ilusion");
    const textoBenditaIlusion = document.getElementById("texto-bendita-ilusion");

    const capaOjos = document.getElementById("capa-ojos");
    const ojos = document.querySelectorAll(".ojo");
    const cascadas = document.querySelectorAll(".cascada");
    const canvasGotasCascada = document.getElementById("canvas-gotas-cascada");
    const ctxGotasCascada = canvasGotasCascada.getContext("2d");
    const capaTextosOjos = document.getElementById("capa-textos-ojos");
    const aguaSubiendo = document.getElementById("agua-subiendo");

    // Elementos Baños
    const contenedorCristal = document.getElementById("contenedor-cristal");
    const canvasEmpanado = document.getElementById("canvas-empanado");
    const ctxEmpanado = canvasEmpanado.getContext("2d");
    const canvasGotas = document.getElementById("canvas-gotas");
    const ctxGotas = canvasGotas.getContext("2d");
    const canvasGrietas = document.getElementById("canvas-grietas");
    const ctxGrietas = canvasGrietas.getContext("2d");
    const capaFragmentos = document.getElementById("capa-fragmentos");

    // Elementos Bosque y Colmena
    const puerta = document.getElementById("puerta");
    const textoPoema = document.getElementById("texto-poema");
    const canvasAbejas = document.getElementById("canvas-abejas");
    const ctxAbejas = canvasAbejas.getContext("2d");

    // Estados de flujo de Habitación
    let sombraListaParaClick = false;
    let sombraAcostadaActiva = false;
    let sabanaListaParaClick = false;
    let enCuartoFondo2 = false;
    let enCuartoFondo3 = false;
    let benditaClickeada = false;
    let ilusionClickeada = false;
    let ojosActivos = false;
    let clicsEnOjos = 0;
    let ondaAcuosaIniciada = false;

    // Estados de flujo de Baños, Bosque y Colmena
    let estaBorrando = false;
    let temporizadorIniciado = false;
    let empanadoDesaparecido = false;
    let listoParaRomper = false;
    let clicsCristal = 0;
    let cristalRoto = false;
    let transicionColmenaIniciada = false;

    // =========================================
    // 1. SEGUIMIENTO SUAVE AL CURSOR
    // =========================================
    let objetivoX = 0;
    let objetivoY = 0;
    let actualX = 0;
    let actualY = 0;

    const rangoMovimiento = 35;
    const suavizado = 0.06;
    const zoomBase = 1.08;

    visor.addEventListener("mousemove", (e) => {
        if (estaBorrando) return;

        const rect = visor.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const normY = ((e.clientY - rect.top) / rect.height) * 2 - 1;

        objetivoX = -normX * rangoMovimiento;
        objetivoY = -normY * rangoMovimiento;
    });

    function animarCamara() {
        if (!estaBorrando) {
            actualX += (objetivoX - actualX) * suavizado;
            actualY += (objetivoY - actualY) * suavizado;
        }

        camara.style.transform = `scale(${zoomBase}) translate3d(${actualX.toFixed(2)}px, ${actualY.toFixed(2)}px, 0)`;
        requestAnimationFrame(animarCamara);
    }

    animarCamara();

    // =========================================
    // 2. ANIMACIÓN DE ONDA ACUOSA LÍQUIDA (SVG TURBULENCE)
    // =========================================
    function iniciarOndaAcuosa() {
        if (ondaAcuosaIniciada || !turbulenciaAgua) return;
        ondaAcuosaIniciada = true;

        let tiempoAgua = 0;
        function bucleOndaAcuosa() {
            if (aguaSubiendo.style.display === "none") return;
            tiempoAgua += 0.025;
            const freqX = 0.014 + Math.sin(tiempoAgua) * 0.004;
            const freqY = 0.038 + Math.cos(tiempoAgua * 0.8) * 0.007;
            turbulenciaAgua.setAttribute("baseFrequency", `${freqX.toFixed(4)} ${freqY.toFixed(4)}`);
            requestAnimationFrame(bucleOndaAcuosa);
        }
        bucleOndaAcuosa();
    }

    // =========================================
    // 3. SISTEMA DE BRILLOS Y DESTELLOS (CUARTO FONDO 4)
    // =========================================
    let brillosActivos = false;
    let particulasBrillo = [];

    class Destello {
        constructor() {
            this.reiniciar();
        }

        reiniciar() {
            this.x = Math.random() * canvasBrillos.width;
            this.y = Math.random() * canvasBrillos.height;
            this.tamano = Math.random() * 6 + 3;
            this.fase = Math.random() * Math.PI * 2;
            this.velocidadFase = Math.random() * 0.04 + 0.02;
            this.vx = (Math.random() - 0.5) * 0.25;
            this.vy = -Math.random() * 0.3 - 0.1;
        }

        actualizar() {
            this.fase += this.velocidadFase;
            this.x += this.vx;
            this.y += this.vy;

            if (this.y < -15 || this.x < -15 || this.x > canvasBrillos.width + 15) {
                this.reiniciar();
                this.y = canvasBrillos.height + 10;
            }
        }

        dibujar() {
            const alfa = Math.max(0, Math.sin(this.fase));
            if (alfa <= 0.02) return;

            ctxBrillos.save();
            ctxBrillos.translate(this.x, this.y);
            ctxBrillos.globalAlpha = alfa * 0.85;

            const grad = ctxBrillos.createRadialGradient(0, 0, 0, 0, 0, this.tamano * 2.2);
            grad.addColorStop(0, "rgba(255, 250, 220, 0.95)");
            grad.addColorStop(0.4, "rgba(210, 225, 255, 0.45)");
            grad.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctxBrillos.fillStyle = grad;
            ctxBrillos.beginPath();
            ctxBrillos.arc(0, 0, this.tamano * 2.2, 0, Math.PI * 2);
            ctxBrillos.fill();

            ctxBrillos.strokeStyle = "rgba(255, 255, 255, 0.9)";
            ctxBrillos.lineWidth = 1.2;
            ctxBrillos.beginPath();
            ctxBrillos.moveTo(-this.tamano * 1.8, 0);
            ctxBrillos.lineTo(this.tamano * 1.8, 0);
            ctxBrillos.moveTo(0, -this.tamano * 1.8);
            ctxBrillos.lineTo(0, this.tamano * 1.8);
            ctxBrillos.stroke();

            ctxBrillos.restore();
        }
    }

    function iniciarBrillos() {
        if (brillosActivos) return;
        brillosActivos = true;
        canvasBrillos.classList.add("activo");
        canvasBrillos.width = visor.clientWidth;
        canvasBrillos.height = visor.clientHeight;

        particulasBrillo = Array.from({ length: 42 }, () => new Destello());

        function bucleBrillos() {
            if (!escenarioHabitacion.classList.contains("activo")) return;
            ctxBrillos.clearRect(0, 0, canvasBrillos.width, canvasBrillos.height);
            for (const d of particulasBrillo) {
                d.actualizar();
                d.dibujar();
            }
            requestAnimationFrame(bucleBrillos);
        }
        bucleBrillos();
    }

    // =========================================
    // 4. ANIMACIÓN DE NUBE (nube 1 -> 2 -> 3 -> 4 -> nube en 1s)
    // =========================================
    function reproducirAnimacionNube(alTerminar) {
        const secuencia = [
            "habitacion/nube 1.png",
            "habitacion/nube 2.png",
            "habitacion/nube 3.png",
            "habitacion/nube 4.png",
            "habitacion/nube.png"
        ];

        nube.classList.add("visible");
        const intervalo = 250;

        secuencia.forEach((ruta, idx) => {
            setTimeout(() => {
                nube.style.backgroundImage = `url('${ruta}')`;
                if (idx === secuencia.length - 1 && typeof alTerminar === "function") {
                    alTerminar();
                }
            }, idx * intervalo);
        });
    }

    // =========================================
    // 5. SECUENCIA COMPLETA DE HABITACION
    // =========================================
    setTimeout(() => {
        sombra.classList.add("caminando");

        setTimeout(() => {
            cajaTextoHabitacion.classList.add("mostrando");
            requestAnimationFrame(() => cajaTextoHabitacion.classList.add("visible"));

            setTimeout(() => {
                cajaTextoHabitacion.classList.remove("visible");

                setTimeout(() => {
                    cajaTextoHabitacion.classList.remove("mostrando");
                    sombra.classList.remove("caminando");
                    sombra.classList.add("temblando");
                    sombraListaParaClick = true;
                }, 600);
            }, 5000);

        }, 6200);
    }, 5000);

    sombra.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!sombraListaParaClick || sombraAcostadaActiva) return;
        sombraAcostadaActiva = true;

        sombra.style.display = "none";
        sombraAcostada.classList.add("visible");

        setTimeout(() => {
            cobija.classList.add("brillando");
            sabanaListaParaClick = true;
        }, 400);
    });

    // Transición simultánea de cobija, sombra acostada y fondo 1 hacia cuarto(fondo 2)
    cobija.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!sabanaListaParaClick || enCuartoFondo2) return;
        enCuartoFondo2 = true;

        // Coloca cuarto(fondo 2) listo debajo de cuarto(fondo 1)
        cuartoFondo2.classList.add("visible");

        // Detiene el brillo pulsante y desvanece los tres elementos al mismo tiempo (1.6s)
        cobija.classList.remove("brillando");

        requestAnimationFrame(() => {
            cobija.classList.add("desvanecer-simultaneo");
            sombraAcostada.classList.add("desvanecer-simultaneo");
            cuartoFondo1.classList.add("desvanecer-simultaneo");
        });

        setTimeout(() => {
            cobija.style.display = "none";
            sombraAcostada.style.display = "none";
            cuartoFondo1.classList.remove("visible");
            escenarioHabitacion.style.cursor = "pointer";
        }, 1650);
    });

    escenarioHabitacion.addEventListener("click", () => {
        if (!enCuartoFondo2 || enCuartoFondo3) return;
        enCuartoFondo3 = true;
        escenarioHabitacion.style.cursor = "default";

        cuartoFondo3.classList.add("visible");
        requestAnimationFrame(() => {
            cuartoFondo2.style.opacity = "0";
        });
        setTimeout(() => {
            cuartoFondo2.classList.remove("visible");
        }, 1600);

        setTimeout(() => {
            cuartoFondo4.classList.add("visible", "iluminando");
            iniciarBrillos();

            requestAnimationFrame(() => {
                cuartoFondo3.style.opacity = "0";
            });
            setTimeout(() => {
                cuartoFondo3.classList.remove("visible");
            }, 1600);

            setTimeout(() => {
                reproducirAnimacionNube(() => {
                    palabraBendita.classList.add("visible");
                });
            }, 3000);

        }, 2000);
    });

    palabraBendita.addEventListener("click", (e) => {
        e.stopPropagation();
        if (benditaClickeada) return;
        benditaClickeada = true;

        palabraBendita.classList.add("flotando");

        setTimeout(() => {
            reproducirAnimacionNube(() => {
                palabraIlusion.classList.add("visible");
            });
        }, 600);
    });

    palabraIlusion.addEventListener("click", (e) => {
        e.stopPropagation();
        if (ilusionClickeada) return;
        ilusionClickeada = true;

        veloOscuro.classList.add("activo");
        palabraBendita.style.display = "none";
        palabraIlusion.style.display = "none";
        textoBenditaIlusion.classList.add("visible");

        setTimeout(() => {
            textoBenditaIlusion.classList.remove("visible");
            veloOscuro.classList.remove("activo");
            nube.classList.remove("visible");

            escenarioHabitacion.classList.add("glitch-activo");
            setTimeout(() => {
                escenarioHabitacion.classList.remove("glitch-activo");
            }, 600);

            capaOjos.classList.add("activo");
            ojosActivos = true;
        }, 3200);
    });

    // =========================================
    // 6. GOTAS DE CASCADA + CLICS EN LOS 8 OJOS + AGUA LLENANDO Y EVAPORÁNDOSE EN EL BAÑO
    // =========================================
    let gotasCascada = [];
    let gotasCascadaActivas = false;

    class GotaCascada {
        constructor() {
            this.reiniciar(true);
        }

        reiniciar(inicioAleatorio = false) {
            const activas = Array.from(cascadas).filter(c => c.classList.contains("activa"));
            if (activas.length === 0) {
                this.x = Math.random() * canvasGotasCascada.width;
                this.y = -20;
            } else {
                const elegida = activas[Math.floor(Math.random() * activas.length)];
                const estilos = getComputedStyle(elegida);
                const leftPct = parseFloat(estilos.left) / visor.clientWidth;
                const widthPct = parseFloat(estilos.width) / visor.clientWidth;
                const topPct = parseFloat(estilos.top) / visor.clientHeight;

                this.x = (leftPct + Math.random() * widthPct) * canvasGotasCascada.width;
                this.y = inicioAleatorio
                    ? (topPct + Math.random() * 0.6) * canvasGotasCascada.height
                    : topPct * canvasGotasCascada.height;
            }

            this.radio = Math.random() * 2.2 + 1.2;
            this.vy = Math.random() * 2.8 + 2.2;
            this.vx = (Math.random() - 0.5) * 0.6;
        }

        actualizar() {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += 0.08;

            if (this.y > canvasGotasCascada.height + 10) {
                this.reiniciar(false);
            }
        }

        dibujar() {
            ctxGotasCascada.beginPath();
            ctxGotasCascada.ellipse(this.x, this.y, this.radio * 0.7, this.radio * 1.8, 0, 0, Math.PI * 2);
            ctxGotasCascada.fillStyle = "rgba(210, 242, 255, 0.65)";
            ctxGotasCascada.fill();
        }
    }

    function iniciarGotasCascada() {
        if (gotasCascadaActivas) return;
        gotasCascadaActivas = true;
        canvasGotasCascada.classList.add("activo");
        canvasGotasCascada.width = visor.clientWidth;
        canvasGotasCascada.height = visor.clientHeight;

        gotasCascada = Array.from({ length: 55 }, () => new GotaCascada());

        function bucleGotasCascada() {
            if (!escenarioHabitacion.classList.contains("activo")) return;
            ctxGotasCascada.clearRect(0, 0, canvasGotasCascada.width, canvasGotasCascada.height);
            for (const g of gotasCascada) {
                g.actualizar();
                g.dibujar();
            }
            requestAnimationFrame(bucleGotasCascada);
        }
        bucleGotasCascada();
    }

    const frasesOjos = [
        "Que una.",
        "fontana fluía.",
        "dentro de.",
        "De mi corazón."
    ];

    const nivelesDeslizamientoAgua = ["74%", "50%", "26%"];

    function lanzarTextoDesdeOjo(ojoElemento, frase) {
        const spanTexto = document.createElement("div");
        spanTexto.className = "texto-ojo-flotante";
        spanTexto.textContent = frase;

        const centroX = ojoElemento.offsetLeft + ojoElemento.offsetWidth / 2;
        const centroY = ojoElemento.offsetTop + ojoElemento.offsetHeight / 2;
        let pctX = (centroX / visor.clientWidth) * 100;
        let pctY = (centroY / visor.clientHeight) * 100;

        pctX = Math.max(18, Math.min(82, pctX));
        pctY = Math.max(16, Math.min(86, pctY));

        spanTexto.style.left = `${pctX.toFixed(1)}%`;
        spanTexto.style.top = `${pctY.toFixed(1)}%`;

        capaTextosOjos.appendChild(spanTexto);

        setTimeout(() => {
            spanTexto.remove();
        }, 3200);
    }

    ojos.forEach((ojo) => {
        ojo.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!ojosActivos || clicsEnOjos >= 4) return;

            const indiceOjo = parseInt(ojo.dataset.index, 10);
            clicsEnOjos++;

            // 1. Texto rojo #C70000 saliendo por encima del ojo
            lanzarTextoDesdeOjo(ojo, frasesOjos[clicsEnOjos - 1]);

            // 2. Activa suavemente la cascada en modo Trama + onda acuosa + gotas
            if (cascadas[indiceOjo]) {
                cascadas[indiceOjo].classList.add("activa");
            }
            iniciarOndaAcuosa();
            iniciarGotasCascada();

            // 3. Desliza suavemente el elemento agua hacia arriba
            if (clicsEnOjos < 4) {
                const desplazamientoY = nivelesDeslizamientoAgua[clicsEnOjos - 1];
                aguaSubiendo.style.transform = `translate3d(0, ${desplazamientoY}, 0)`;
            } else {
                // 4º clic: aparecen suavemente el resto de las 8 cascadas
                cascadas.forEach((c, idx) => {
                    setTimeout(() => c.classList.add("activa"), idx * 90);
                });

                // Segundos después de "De mi corazón.":
                // Paso 1: El agua llena por completo toda la pantalla (0%) sin transparencia para ocultar el cambio de escena
                setTimeout(() => {
                    aguaSubiendo.classList.add("llenando-pantalla");

                    // Paso 2: Cuando la pantalla ya está 100% cubierta por el agua (1.75s),
                    // cambiamos silenciosamente la habitación por el baño detrás del agua
                    setTimeout(() => {
                        escenarioBanos.classList.add("activo");
                        iniciarGotas();
                        inicializarEmpanado();
                        escenarioHabitacion.classList.remove("activo");

                        // Paso 3: Ya en el momento del baño, el agua vuelve al modo de fusión Trama
                        // y desaparece suavemente como agua secándose sobre el cristal
                        requestAnimationFrame(() => {
                            aguaSubiendo.classList.remove("llenando-pantalla");
                            aguaSubiendo.classList.add("secandose-en-bano");
                        });

                        // Limpia la capa de agua una vez que terminó de secarse
                        setTimeout(() => {
                            aguaSubiendo.style.display = "none";
                        }, 2500);

                    }, 1750);
                }, 2200);
            }
        });
    });

    // =========================================
    // 7. ESCENARIO 2: BAÑOS (GOTAS, EMPAÑADO Y VIDRIO)
    // =========================================
    let gotas = [];
    let gotasIniciadas = false;
    const cantidadGotas = 34;

    class Gota {
        constructor() {
            this.reiniciar(true);
        }

        reiniciar(inicioAleatorio = false) {
            this.x = Math.random() * canvasGotas.width;
            this.y = inicioAleatorio ? Math.random() * canvasGotas.height : -10;
            this.radio = Math.random() * 2.2 + 1.5;
            this.velocidadY = Math.random() * 0.45 + 0.15;
            this.aceleracion = Math.random() * 0.015 + 0.005;
            this.wobble = Math.random() * Math.PI * 2;
            this.estela = [];
        }

        actualizar() {
            if (Math.random() < 0.03) {
                this.velocidadY *= 0.4;
            } else {
                this.velocidadY = Math.min(this.velocidadY + this.aceleracion, 2.4);
            }

            this.wobble += 0.08;
            this.x += Math.sin(this.wobble) * 0.22;
            this.y += this.velocidadY;

            this.estela.push({ x: this.x, y: this.y, r: this.radio * 0.45 });
            if (this.estela.length > 28) {
                this.estela.shift();
            }

            if (this.y > canvasGotas.height + 20) {
                this.reiniciar(false);
            }
        }

        dibujar() {
            for (let i = 0; i < this.estela.length; i++) {
                const punto = this.estela[i];
                const alfa = (i / this.estela.length) * 0.22;
                ctxGotas.beginPath();
                ctxGotas.arc(punto.x, punto.y, punto.r, 0, Math.PI * 2);
                ctxGotas.fillStyle = `rgba(220, 240, 255, ${alfa})`;
                ctxGotas.fill();
            }

            ctxGotas.save();
            ctxGotas.beginPath();
            ctxGotas.ellipse(this.x, this.y, this.radio * 0.85, this.radio * 1.25, 0, 0, Math.PI * 2);
            ctxGotas.fillStyle = "rgba(210, 235, 255, 0.35)";
            ctxGotas.strokeStyle = "rgba(255, 255, 255, 0.55)";
            ctxGotas.lineWidth = 0.8;
            ctxGotas.fill();
            ctxGotas.stroke();

            ctxGotas.beginPath();
            ctxGotas.arc(this.x - this.radio * 0.25, this.y - this.radio * 0.35, this.radio * 0.3, 0, Math.PI * 2);
            ctxGotas.fillStyle = "rgba(255, 255, 255, 0.85)";
            ctxGotas.fill();
            ctxGotas.restore();
        }
    }

    function iniciarGotas() {
        if (gotasIniciadas) return;
        gotasIniciadas = true;

        canvasGotas.width = visor.clientWidth;
        canvasGotas.height = visor.clientHeight;
        gotas = Array.from({ length: cantidadGotas }, () => new Gota());

        function bucleGotas() {
            if (cristalRoto) return;
            ctxGotas.clearRect(0, 0, canvasGotas.width, canvasGotas.height);
            for (const g of gotas) {
                g.actualizar();
                g.dibujar();
            }
            requestAnimationFrame(bucleGotas);
        }
        bucleGotas();
    }

    const imgEmpanado = new Image();
    imgEmpanado.src = "baños/empañado(1).png";

    let ultimoPuntoX = null;
    let ultimoPuntoY = null;
    let trazosLimpieza = 0;

    function inicializarEmpanado() {
        canvasEmpanado.width = visor.clientWidth;
        canvasEmpanado.height = visor.clientHeight;
        canvasGrietas.width = visor.clientWidth;
        canvasGrietas.height = visor.clientHeight;

        ctxEmpanado.globalCompositeOperation = "source-over";
        if (imgEmpanado.complete && imgEmpanado.naturalWidth > 0) {
            ctxEmpanado.drawImage(imgEmpanado, 0, 0, canvasEmpanado.width, canvasEmpanado.height);
        }

        const gradienteVaho = ctxEmpanado.createRadialGradient(
            canvasEmpanado.width * 0.5, canvasEmpanado.height * 0.5, canvasEmpanado.width * 0.08,
            canvasEmpanado.width * 0.5, canvasEmpanado.height * 0.5, canvasEmpanado.width * 0.72
        );
        gradienteVaho.addColorStop(0, "rgba(225, 238, 250, 0.68)");
        gradienteVaho.addColorStop(1, "rgba(195, 218, 238, 0.85)");
        ctxEmpanado.fillStyle = gradienteVaho;
        ctxEmpanado.fillRect(0, 0, canvasEmpanado.width, canvasEmpanado.height);
    }

    function borrarEmpanadoEnPunto(e) {
        const rect = canvasEmpanado.getBoundingClientRect();
        const scaleX = canvasEmpanado.width / rect.width;
        const scaleY = canvasEmpanado.height / rect.height;

        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        ctxEmpanado.globalCompositeOperation = "destination-out";
        const radioPincel = canvasEmpanado.width * 0.07;

        const gradienteBorrado = ctxEmpanado.createRadialGradient(x, y, radioPincel * 0.25, x, y, radioPincel);
        gradienteBorrado.addColorStop(0, "rgba(0, 0, 0, 1)");
        gradienteBorrado.addColorStop(0.65, "rgba(0, 0, 0, 0.8)");
        gradienteBorrado.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctxEmpanado.fillStyle = gradienteBorrado;
        ctxEmpanado.beginPath();
        ctxEmpanado.arc(x, y, radioPincel, 0, Math.PI * 2);
        ctxEmpanado.fill();

        if (ultimoPuntoX !== null && ultimoPuntoY !== null) {
            ctxEmpanado.lineWidth = radioPincel * 1.35;
            ctxEmpanado.lineCap = "round";
            ctxEmpanado.strokeStyle = "rgba(0, 0, 0, 0.7)";
            ctxEmpanado.beginPath();
            ctxEmpanado.moveTo(ultimoPuntoX, ultimoPuntoY);
            ctxEmpanado.lineTo(x, y);
            ctxEmpanado.stroke();
        }

        ultimoPuntoX = x;
        ultimoPuntoY = y;
        trazosLimpieza++;

        const blurRestante = Math.max(0, 11 - trazosLimpieza * 0.22);
        canvasEmpanado.style.backdropFilter = `blur(${blurRestante.toFixed(1)}px)`;
        canvasEmpanado.style.webkitBackdropFilter = `blur(${blurRestante.toFixed(1)}px)`;

        if (!temporizadorIniciado) {
            temporizadorIniciado = true;
            setTimeout(() => {
                canvasEmpanado.classList.add("desvanecido");
                canvasEmpanado.style.backdropFilter = "blur(0px)";
                canvasEmpanado.style.webkitBackdropFilter = "blur(0px)";
                empanadoDesaparecido = true;
                estaBorrando = false;

                escenarioBosque.classList.add("visible-debajo");

                setTimeout(() => {
                    listoParaRomper = true;
                    escenarioBanos.classList.add("listo-para-romper");
                }, 3000);

            }, 5000);
        }
    }

    canvasEmpanado.addEventListener("mousedown", (e) => {
        if (!escenarioBanos.classList.contains("activo") || empanadoDesaparecido) return;
        estaBorrando = true;
        ultimoPuntoX = null;
        ultimoPuntoY = null;
        borrarEmpanadoEnPunto(e);
    });

    canvasEmpanado.addEventListener("mousemove", (e) => {
        if (!estaBorrando || empanadoDesaparecido) return;
        borrarEmpanadoEnPunto(e);
    });

    window.addEventListener("mouseup", () => {
        if (estaBorrando) {
            estaBorrando = false;
            ultimoPuntoX = null;
            ultimoPuntoY = null;
        }
    });

    function dibujarGrietaOscura(x, y, intensidad) {
        ctxGrietas.save();

        const ramas = 10 + intensidad * 4;
        for (let i = 0; i < ramas; i++) {
            let cx = x;
            let cy = y;
            let angulo = (Math.PI * 2 * i) / ramas + (Math.random() - 0.5) * 0.4;
            const segmentos = 5 + Math.floor(Math.random() * 4);

            const puntos = [{ x: cx, y: cy }];
            for (let s = 0; s < segmentos; s++) {
                const largo = (Math.random() * 38 + 22) * (1 + intensidad * 0.35);
                angulo += (Math.random() - 0.5) * 0.55;
                cx += Math.cos(angulo) * largo;
                cy += Math.sin(angulo) * largo;
                puntos.push({ x: cx, y: cy });
            }

            ctxGrietas.beginPath();
            ctxGrietas.moveTo(puntos[0].x + 1, puntos[0].y + 1);
            for (let p = 1; p < puntos.length; p++) {
                ctxGrietas.lineTo(puntos[p].x + 1, puntos[p].y + 1);
            }
            ctxGrietas.strokeStyle = "rgba(210, 230, 245, 0.45)";
            ctxGrietas.lineWidth = 1.2;
            ctxGrietas.stroke();

            ctxGrietas.beginPath();
            ctxGrietas.moveTo(puntos[0].x, puntos[0].y);
            for (let p = 1; p < puntos.length; p++) {
                ctxGrietas.lineTo(puntos[p].x, puntos[p].y);
            }
            ctxGrietas.strokeStyle = "rgba(12, 18, 28, 0.92)";
            ctxGrietas.lineWidth = Math.random() * 1.8 + 0.9;
            ctxGrietas.stroke();
        }
        ctxGrietas.restore();
    }

    function quebrarDesdeUltimoClic(impactoX, impactoY) {
        cristalRoto = true;

        escenarioBosque.classList.add("activo");
        escenarioBosque.classList.remove("visible-debajo");

        const ox = (impactoX / canvasGrietas.width) * 100;
        const oy = (impactoY / canvasGrietas.height) * 100;

        const puntosBorde = [];
        const divisiones = 7;

        for (let i = 0; i < divisiones; i++) puntosBorde.push({ x: (i / divisiones) * 100, y: 0 });
        for (let i = 0; i < divisiones; i++) puntosBorde.push({ x: 100, y: (i / divisiones) * 100 });
        for (let i = 0; i < divisiones; i++) puntosBorde.push({ x: 100 - (i / divisiones) * 100, y: 100 });
        for (let i = 0; i < divisiones; i++) puntosBorde.push({ x: 0, y: 100 - (i / divisiones) * 100 });

        contenedorCristal.style.opacity = "0";

        for (let i = 0; i < puntosBorde.length; i++) {
            const p1 = puntosBorde[i];
            const p2 = puntosBorde[(i + 1) % puntosBorde.length];

            const factorAnillo = 0.32 + Math.random() * 0.22;
            const m1x = ox + (p1.x - ox) * factorAnillo;
            const m1y = oy + (p1.y - oy) * factorAnillo;
            const m2x = ox + (p2.x - ox) * factorAnillo;
            const m2y = oy + (p2.y - oy) * factorAnillo;

            crearEsquirlaVidrio(
                `${ox}% ${oy}%, ${m1x}% ${m1y}%, ${m2x}% ${m2y}%`,
                (m1x + m2x) / 2 - ox,
                (m1y + m2y) / 2 - oy,
                true
            );

            crearEsquirlaVidrio(
                `${m1x}% ${m1y}%, ${p1.x}% ${p1.y}%, ${p2.x}% ${p2.y}%, ${m2x}% ${m2y}%`,
                (p1.x + p2.x) / 2 - ox,
                (p1.y + p2.y) / 2 - oy,
                false
            );
        }

        setTimeout(() => {
            escenarioBanos.classList.remove("activo");
        }, 1450);
    }

    function crearEsquirlaVidrio(poligonoClip, dirX, dirY, esCentral) {
        const esquirla = document.createElement("div");
        esquirla.className = "esquirla-vidrio";
        esquirla.style.clipPath = `polygon(${poligonoClip})`;

        const brilloAngulo = Math.floor(Math.random() * 360);
        esquirla.style.backgroundImage = `
            linear-gradient(${brilloAngulo}deg, rgba(255,255,255,0.28) 0%, rgba(180,220,245,0.08) 45%, rgba(10,20,35,0.22) 100%),
            url('baños/baldosas.png')
        `;
        esquirla.style.backgroundSize = "100% 100%, 100% 100%";

        capaFragmentos.appendChild(esquirla);

        requestAnimationFrame(() => {
            const impulso = esCentral ? 2.4 : 1.3;
            const despX = dirX * impulso + (Math.random() - 0.5) * 90;
            const despY = 340 + Math.abs(dirY) * 1.6 + Math.random() * 280;
            const rotZ = (Math.random() - 0.5) * 110;
            const rotX = (Math.random() - 0.5) * 85;
            const rotY = (Math.random() - 0.5) * 85;
            const escala = esCentral ? 0.92 : 0.98;

            esquirla.style.transform = `translate3d(${despX}px, ${despY}px, 40px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${escala})`;
            esquirla.style.opacity = "0";
        });
    }

    escenarioBanos.addEventListener("click", (e) => {
        if (!listoParaRomper || cristalRoto) return;

        clicsCristal++;

        const rect = canvasGrietas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (canvasGrietas.width / rect.width);
        const y = (e.clientY - rect.top) * (canvasGrietas.height / rect.height);

        contenedorCristal.classList.remove("sacudida");
        void contenedorCristal.offsetWidth;
        contenedorCristal.classList.add("sacudida");

        if (clicsCristal === 1 || clicsCristal === 2) {
            dibujarGrietaOscura(x, y, clicsCristal);
        } else if (clicsCristal >= 3) {
            dibujarGrietaOscura(x, y, 3);
            quebrarDesdeUltimoClic(x, y);
        }
    });

    // =========================================
    // 8. ESCENARIO 3 Y 4: BOSQUE -> COLMENA + ABEJAS + TEXTO (SIN TILDES)
    // =========================================
    const mensajeColmena = "que una colmena tenia\ndentro de mi corazon.";

    function iniciarMaquinaEscribir() {
        let indice = 0;
        textoPoema.textContent = "";
        textoPoema.classList.add("escribiendo");

        function escribirCaracter() {
            if (indice < mensajeColmena.length) {
                textoPoema.textContent += mensajeColmena.charAt(indice);
                indice++;

                const retraso = mensajeColmena.charAt(indice - 1) === "\n"
                    ? 350
                    : Math.random() * 45 + 55;

                setTimeout(escribirCaracter, retraso);
            } else {
                setTimeout(() => {
                    textoPoema.classList.remove("escribiendo");
                }, 2500);
            }
        }
        escribirCaracter();
    }

    let abejas = [];
    let animacionAbejasActiva = false;
    const cantidadAbejas = 38;

    class Abeja {
        constructor() {
            this.reiniciar(true);
        }

        reiniciar(inicioAleatorio = false) {
            this.x = inicioAleatorio
                ? Math.random() * canvasAbejas.width
                : (Math.random() < 0.5 ? -10 : canvasAbejas.width + 10);
            this.y = Math.random() * canvasAbejas.height;
            this.radio = Math.random() * 1.8 + 1.2;
            this.velocidadBase = Math.random() * 1.4 + 0.8;
            this.angulo = Math.random() * Math.PI * 2;
            this.cambioAngulo = 0;

            const colores = ["#FFD54F", "#FFC107", "#FFE082", "#FFB300"];
            this.color = colores[Math.floor(Math.random() * colores.length)];
            this.faseAleteo = Math.random() * Math.PI * 2;
        }

        actualizar() {
            this.cambioAngulo += (Math.random() - 0.5) * 0.18;
            this.cambioAngulo *= 0.9;
            this.angulo += this.cambioAngulo;

            const centroX = canvasAbejas.width / 2;
            const centroY = canvasAbejas.height / 2;
            const distCentro = Math.hypot(centroX - this.x, centroY - this.y);

            if (distCentro > canvasAbejas.width * 0.48) {
                const anguloAlCentro = Math.atan2(centroY - this.y, centroX - this.x);
                this.angulo += Math.sin(anguloAlCentro - this.angulo) * 0.05;
            }

            const vx = Math.cos(this.angulo) * this.velocidadBase;
            const vy = Math.sin(this.angulo) * this.velocidadBase;

            this.prevX = this.x;
            this.prevY = this.y;

            this.x += vx;
            this.y += vy;
            this.faseAleteo += 0.45;
        }

        dibujar() {
            ctxAbejas.beginPath();
            ctxAbejas.moveTo(this.prevX, this.prevY);
            ctxAbejas.lineTo(this.x, this.y);
            ctxAbejas.strokeStyle = "rgba(255, 224, 130, 0.35)";
            ctxAbejas.lineWidth = this.radio * 0.9;
            ctxAbejas.stroke();

            const brillo = 0.75 + Math.sin(this.faseAleteo) * 0.25;
            ctxAbejas.save();
            ctxAbejas.globalAlpha = brillo;
            ctxAbejas.beginPath();
            ctxAbejas.arc(this.x, this.y, this.radio, 0, Math.PI * 2);
            ctxAbejas.fillStyle = this.color;
            ctxAbejas.shadowColor = "#FFB300";
            ctxAbejas.shadowBlur = 6;
            ctxAbejas.fill();
            ctxAbejas.restore();
        }
    }

    function iniciarAbejas() {
        if (animacionAbejasActiva) return;
        animacionAbejasActiva = true;
        canvasAbejas.width = visor.clientWidth;
        canvasAbejas.height = visor.clientHeight;

        abejas = Array.from({ length: cantidadAbejas }, () => new Abeja());

        function bucleAbejas() {
            ctxAbejas.clearRect(0, 0, canvasAbejas.width, canvasAbejas.height);
            for (const abeja of abejas) {
                abeja.actualizar();
                abeja.dibujar();
            }
            requestAnimationFrame(bucleAbejas);
        }
        bucleAbejas();
    }

    const entrarALaColmena = () => {
        if (transicionColmenaIniciada || !cristalRoto) return;
        transicionColmenaIniciada = true;

        puerta.classList.add("abierta");
        puerta.style.cursor = "default";
        escenarioBosque.classList.add("acercando");

        setTimeout(() => {
            escenarioBosque.classList.remove("activo");
            escenarioColmena.classList.add("activo");
            iniciarAbejas();

            setTimeout(iniciarMaquinaEscribir, 600);
        }, 1100);
    };

    puerta.addEventListener("click", entrarALaColmena);
    puerta.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            entrarALaColmena();
        }
    });
});
