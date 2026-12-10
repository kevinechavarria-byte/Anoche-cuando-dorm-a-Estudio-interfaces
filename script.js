document.addEventListener("DOMContentLoaded", () => {
    const visor = document.getElementById("visor");
    const camara = document.getElementById("camara");

    // Escenarios
    const escenarioHabitacion = document.getElementById("escenario-habitacion");
    const escenarioBanos = document.getElementById("escenario-banos");
    const escenarioBosque = document.getElementById("escenario-bosque");
    const escenarioColmena = document.getElementById("escenario-colmena");

    // Elementos Habitación
    const cuartoFondo1 = document.getElementById("cuarto-fondo-1");
    const cuartoFondo2 = document.getElementById("cuarto-fondo-2");
    const cuartoFondo3 = document.getElementById("cuarto-fondo-3");
    const cobija = document.getElementById("cobija");
    const sombra = document.getElementById("sombra");
    const sombraAcostada = document.getElementById("sombra-acostada");
    const cajaTextoHabitacion = document.getElementById("caja-texto-habitacion");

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
    // 2. ESCENARIO 1: SECUENCIA COMPLETA DE HABITACION
    // =========================================
    // Paso A: A los 5s entra la sombra caminando desde la izquierda (dura 4.2s)
    setTimeout(() => {
        sombra.classList.add("caminando");

        // Paso B: 2 segundos después de que la sombra termine de aparecer (4.2s + 2s = 6.2s)
        setTimeout(() => {
            cajaTextoHabitacion.classList.add("visible");

            // Paso C: Después de 5 segundos desaparece el texto y la sombra comienza a temblar
            setTimeout(() => {
                cajaTextoHabitacion.classList.remove("visible");

                setTimeout(() => {
                    sombra.classList.remove("caminando");
                    sombra.classList.add("temblando");
                    sombraListaParaClick = true;
                }, 600);
            }, 5000);

        }, 6200);
    }, 5000);

    // Paso D: Clic en la sombra temblando -> desaparece al instante y aparece sombra acostada
    sombra.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!sombraListaParaClick || sombraAcostadaActiva) return;
        sombraAcostadaActiva = true;

        // Desaparece sin transición y aparece sombra acostada al instante
        sombra.style.display = "none";
        sombraAcostada.classList.add("visible");

        // La sábana/cobija empieza a brillar ligeramente
        setTimeout(() => {
            cobija.classList.add("brillando");
            sabanaListaParaClick = true;
        }, 400);
    });

    // Paso E: Clic en la sábana brillando -> elementos se desvanecen y cuarto(fondo 1) pasa a cuarto(fondo 2)
    cobija.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!sabanaListaParaClick || enCuartoFondo2) return;
        enCuartoFondo2 = true;

        cobija.classList.remove("brillando");
        cobija.classList.add("elemento-desvanecido");
        sombraAcostada.classList.add("elemento-desvanecido");

        // Transición suave de fondo 1 a fondo 2
        cuartoFondo2.classList.add("visible");
        setTimeout(() => {
            cuartoFondo1.classList.remove("visible");
            escenarioHabitacion.style.cursor = "pointer";
        }, 300);
    });

    // Paso F: Clic en cualquier lado estando en fondo 2 -> pasa a fondo 3 -> pasa a Baños
    escenarioHabitacion.addEventListener("click", () => {
        if (!enCuartoFondo2) return;

        if (!enCuartoFondo3) {
            enCuartoFondo3 = true;
            cuartoFondo3.classList.add("visible");
            setTimeout(() => {
                cuartoFondo2.classList.remove("visible");
            }, 300);
        } else {
            // Al volver a hacer clic en fondo 3, pasa suavemente al escenario de Baños
            escenarioHabitacion.style.cursor = "default";
            escenarioBanos.classList.add("activo");
            iniciarGotas();
            inicializarEmpanado();

            setTimeout(() => {
                escenarioHabitacion.classList.remove("activo");
            }, 200);
        }
    });

    // =========================================
    // 3. ESCENARIO 2: GOTAS RESBALANDO POR EL CRISTAL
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

    // =========================================
    // 4. EMPAÑADO(1) CON DIFUMINADO Y ESPERA DE 3s
    // =========================================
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

                // Solo se habilita el bosque debajo cuando ya estamos en el tramo final de baños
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

    // =========================================
    // 5. GRIETAS OSCURAS Y QUIEBRE DE VIDRIO DESDE EL ÚLTIMO CLIC
    // =========================================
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
            escenarioBanos.style.display = "none";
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
    // 6. ESCENARIO 3 Y 4: BOSQUE -> COLMENA + ABEJAS + TEXTO (SIN TILDES)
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
