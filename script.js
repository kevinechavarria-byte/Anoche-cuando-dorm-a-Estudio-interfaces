document.addEventListener("DOMContentLoaded", () => {
    const visor = document.getElementById("visor");
    const camara = document.getElementById("camara");

    // Escenarios
    const escenarioBanos = document.getElementById("escenario-banos");
    const escenarioBosque = document.getElementById("escenario-bosque");
    const escenarioColmena = document.getElementById("escenario-colmena");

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

    // Estados de flujo
    let estaBorrando = false;
    let temporizadorIniciado = false;
    let empanadoDesaparecido = false;
    let clicsCristal = 0;
    let cristalRoto = false;
    let transicionColmenaIniciada = false;

    // =========================================
    // 1. SEGUIMIENTO SUAVE AL CURSOR (SE DETIENE AL BORRAR)
    // =========================================
    let objetivoX = 0;
    let objetivoY = 0;
    let actualX = 0;
    let actualY = 0;

    const rangoMovimiento = 35;
    const suavizado = 0.06;
    const zoomBase = 1.08;

    visor.addEventListener("mousemove", (e) => {
        // Si está manteniendo clic para borrar empañado, la pantalla se queda quieta
        if (estaBorrando) return;

        const rect = visor.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const normY = ((e.clientY - rect.top) / rect.height) * 2 - 1;

        objetivoX = -normX * rangoMovimiento;
        objetivoY = -normY * rangoMovimiento;
    });

    function animarCamara() {
        // Solo interpola el movimiento cuando NO se está borrando
        if (!estaBorrando) {
            actualX += (objetivoX - actualX) * suavizado;
            actualY += (objetivoY - actualY) * suavizado;
        }

        camara.style.transform = `scale(${zoomBase}) translate3d(${actualX.toFixed(2)}px, ${actualY.toFixed(2)}px, 0)`;
        requestAnimationFrame(animarCamara);
    }

    animarCamara();

    // =========================================
    // 2. ESCENARIO 1: GOTAS RESBALANDO
    // =========================================
    let gotas = [];
    const cantidadGotas = 32;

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
            // Pausa breves instantes como gotas reales por tensión superficial
            if (Math.random() < 0.03) {
                this.velocidadY *= 0.4;
            } else {
                this.velocidadY = Math.min(this.velocidadY + this.aceleracion, 2.4);
            }

            this.wobble += 0.08;
            this.x += Math.sin(this.wobble) * 0.22;
            this.y += this.velocidadY;

            // Guarda puntos de la estela húmeda
            this.estela.push({ x: this.x, y: this.y, r: this.radio * 0.45 });
            if (this.estela.length > 28) {
                this.estela.shift();
            }

            if (this.y > canvasGotas.height + 20) {
                this.reiniciar(false);
            }
        }

        dibujar() {
            // Estela de agua detrás de la gota
            for (let i = 0; i < this.estela.length; i++) {
                const punto = this.estela[i];
                const alfa = (i / this.estela.length) * 0.22;
                ctxGotas.beginPath();
                ctxGotas.arc(punto.x, punto.y, punto.r, 0, Math.PI * 2);
                ctxGotas.fillStyle = `rgba(220, 240, 255, ${alfa})`;
                ctxGotas.fill();
            }

            // Cuerpo de la gota con reflejo especular
            ctxGotas.save();
            ctxGotas.beginPath();
            ctxGotas.ellipse(this.x, this.y, this.radio * 0.85, this.radio * 1.25, 0, 0, Math.PI * 2);
            ctxGotas.fillStyle = "rgba(210, 235, 255, 0.35)";
            ctxGotas.strokeStyle = "rgba(255, 255, 255, 0.55)";
            ctxGotas.lineWidth = 0.8;
            ctxGotas.fill();
            ctxGotas.stroke();

            // Brillo interno de la gota
            ctxGotas.beginPath();
            ctxGotas.arc(this.x - this.radio * 0.25, this.y - this.radio * 0.35, this.radio * 0.3, 0, Math.PI * 2);
            ctxGotas.fillStyle = "rgba(255, 255, 255, 0.85)";
            ctxGotas.fill();
            ctxGotas.restore();
        }
    }

    function iniciarGotas() {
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

    iniciarGotas();

    // =========================================
    // 3. EMPAÑADO(1) Y BORRADO AL HACER CLIC
    // =========================================
    const imgEmpanado = new Image();
    imgEmpanado.src = "baños/empañado(1).png";

    let ultimoPuntoX = null;
    let ultimoPuntoY = null;

    function inicializarEmpanado() {
        canvasEmpanado.width = visor.clientWidth;
        canvasEmpanado.height = visor.clientHeight;
        canvasGrietas.width = visor.clientWidth;
        canvasGrietas.height = visor.clientHeight;

        ctxEmpanado.globalCompositeOperation = "source-over";
        if (imgEmpanado.complete && imgEmpanado.naturalWidth > 0) {
            ctxEmpanado.drawImage(imgEmpanado, 0, 0, canvasEmpanado.width, canvasEmpanado.height);
        }

        // Vaho húmedo adicional sobre el elemento empañado(1)
        const gradienteVaho = ctxEmpanado.createRadialGradient(
            canvasEmpanado.width * 0.5, canvasEmpanado.height * 0.5, canvasEmpanado.width * 0.1,
            canvasEmpanado.width * 0.5, canvasEmpanado.height * 0.5, canvasEmpanado.width * 0.7
        );
        gradienteVaho.addColorStop(0, "rgba(235, 245, 255, 0.35)");
        gradienteVaho.addColorStop(1, "rgba(205, 228, 245, 0.55)");
        ctxEmpanado.fillStyle = gradienteVaho;
        ctxEmpanado.fillRect(0, 0, canvasEmpanado.width, canvasEmpanado.height);
    }

    imgEmpanado.onload = inicializarEmpanado;
    setTimeout(inicializarEmpanado, 100);

    function borrarEmpanadoEnPunto(e) {
        const rect = canvasEmpanado.getBoundingClientRect();
        const scaleX = canvasEmpanado.width / rect.width;
        const scaleY = canvasEmpanado.height / rect.height;

        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        ctxEmpanado.globalCompositeOperation = "destination-out";
        const radioPincel = canvasEmpanado.width * 0.065;

        const gradienteBorrado = ctxEmpanado.createRadialGradient(x, y, radioPincel * 0.25, x, y, radioPincel);
        gradienteBorrado.addColorStop(0, "rgba(0, 0, 0, 1)");
        gradienteBorrado.addColorStop(0.65, "rgba(0, 0, 0, 0.75)");
        gradienteBorrado.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctxEmpanado.fillStyle = gradienteBorrado;
        ctxEmpanado.beginPath();
        ctxEmpanado.arc(x, y, radioPincel, 0, Math.PI * 2);
        ctxEmpanado.fill();

        if (ultimoPuntoX !== null && ultimoPuntoY !== null) {
            ctxEmpanado.lineWidth = radioPincel * 1.3;
            ctxEmpanado.lineCap = "round";
            ctxEmpanado.strokeStyle = "rgba(0, 0, 0, 0.65)";
            ctxEmpanado.beginPath();
            ctxEmpanado.moveTo(ultimoPuntoX, ultimoPuntoY);
            ctxEmpanado.lineTo(x, y);
            ctxEmpanado.stroke();
        }

        ultimoPuntoX = x;
        ultimoPuntoY = y;

        // Inicia la cuenta regresiva de 5 segundos la primera vez que empieza a borrar
        if (!temporizadorIniciado) {
            temporizadorIniciado = true;
            setTimeout(() => {
                canvasEmpanado.classList.add("desvanecido");
                empanadoDesaparecido = true;
                estaBorrando = false; // Libera la cámara por si seguía presionado
                escenarioBanos.classList.add("listo-para-romper");
            }, 5000);
        }
    }

    // Al presionar clic sobre empañado(1): detiene cámara y empieza a borrar
    canvasEmpanado.addEventListener("mousedown", (e) => {
        if (empanadoDesaparecido) return;
        estaBorrando = true;
        ultimoPuntoX = null;
        ultimoPuntoY = null;
        borrarEmpanadoEnPunto(e);
    });

    canvasEmpanado.addEventListener("mousemove", (e) => {
        if (!estaBorrando || empanadoDesaparecido) return;
        borrarEmpanadoEnPunto(e);
    });

    // Al soltar el clic en cualquier parte: la cámara vuelve a moverse
    window.addEventListener("mouseup", () => {
        if (estaBorrando) {
            estaBorrando = false;
            ultimoPuntoX = null;
            ultimoPuntoY = null;
        }
    });

    // =========================================
    // 4. FRAGMENTAR Y QUEBRAR PANTALLA EN 3 CLICS
    // =========================================
    function dibujarGrieta(x, y, intensidad) {
        ctxGrietas.save();
        ctxGrietas.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctxGrietas.shadowColor = "rgba(180, 220, 255, 0.9)";
        ctxGrietas.shadowBlur = 4;

        const ramas = 9 + intensidad * 4;
        for (let i = 0; i < ramas; i++) {
            let cx = x;
            let cy = y;
            let angulo = (Math.PI * 2 * i) / ramas + (Math.random() - 0.5) * 0.35;
            const segmentos = 4 + Math.floor(Math.random() * 4);

            ctxGrietas.beginPath();
            ctxGrietas.moveTo(cx, cy);
            ctxGrietas.lineWidth = Math.random() * 1.6 + 0.6;

            for (let s = 0; s < segmentos; s++) {
                const largo = (Math.random() * 35 + 20) * (1 + intensidad * 0.35);
                angulo += (Math.random() - 0.5) * 0.55;
                cx += Math.cos(angulo) * largo;
                cy += Math.sin(angulo) * largo;
                ctxGrietas.lineTo(cx, cy);
            }
            ctxGrietas.stroke();
        }
        ctxGrietas.restore();
    }

    function quebrarEscenarioBanos() {
        cristalRoto = true;

        // Prepara el escenario del bosque justo debajo para que se vea al caer los trozos
        escenarioBosque.classList.add("activo");

        // Oculta el contenedor entero y genera una cuadrícula de fragmentos poligonales
        contenedorCristal.style.opacity = "0";

        const filas = 4;
        const columnas = 5;
        const anchoPct = 100 / columnas;
        const altoPct = 100 / filas;

        for (let f = 0; f < filas; f++) {
            for (let c = 0; c < columnas; c++) {
                // Crea 2 triángulos por cada celda para simular esquirlas irregulares
                for (let t = 0; t < 2; t++) {
                    const fragmento = document.createElement("div");
                    fragmento.className = "fragmento-cristal";

                    const x1 = c * anchoPct;
                    const y1 = f * altoPct;
                    const x2 = (c + 1) * anchoPct;
                    const y2 = (f + 1) * altoPct;

                    if (t === 0) {
                        fragmento.style.clipPath = `polygon(${x1}% ${y1}%, ${x2}% ${y1}%, ${x1}% ${y2}%)`;
                    } else {
                        fragmento.style.clipPath = `polygon(${x2}% ${y1}%, ${x2}% ${y2}%, ${x1}% ${y2}%)`;
                    }

                    capaFragmentos.appendChild(fragmento);

                    // Anima la caída y dispersión de cada cristal
                    requestAnimationFrame(() => {
                        const despX = (Math.random() - 0.5) * 260;
                        const despY = 300 + Math.random() * 350;
                        const rotZ = (Math.random() - 0.5) * 90;
                        const rotX = (Math.random() - 0.5) * 60;

                        fragmento.style.transform = `translate3d(${despX}px, ${despY}px, 0) rotateZ(${rotZ}deg) rotateX(${rotX}deg)`;
                        fragmento.style.opacity = "0";
                    });
                }
            }
        }

        // Retira el escenario de baños una vez que los fragmentos han caído
        setTimeout(() => {
            escenarioBanos.classList.remove("activo");
            escenarioBanos.style.display = "none";
        }, 1300);
    }

    escenarioBanos.addEventListener("click", (e) => {
        // Solo responde a los clics de fragmentación cuando empañado(1) ya desapareció
        if (!empanadoDesaparecido || cristalRoto) return;

        clicsCristal++;

        const rect = canvasGrietas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (canvasGrietas.width / rect.width);
        const y = (e.clientY - rect.top) * (canvasGrietas.height / rect.height);

        // Efecto de impacto en la pantalla
        contenedorCristal.classList.remove("sacudida");
        void contenedorCristal.offsetWidth; // Reinicia la animación CSS
        contenedorCristal.classList.add("sacudida");

        if (clicsCristal === 1 || clicsCristal === 2) {
            dibujarGrieta(x, y, clicsCristal);
        } else if (clicsCristal >= 3) {
            dibujarGrieta(x, y, 3);
            quebrarEscenarioBanos();
        }
    });

    // =========================================
    // 5. ESCENARIO 2 Y 3: BOSQUE -> COLMENA + ABEJAS + TEXTO
    // =========================================
    const mensajeColmena = "que una colmena tenía\ndentro de mi corazón.";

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