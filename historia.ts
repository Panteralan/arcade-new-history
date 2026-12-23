/**
 * Historia: escenas, diálogos y cinemáticas en español.
 * Basada en la extensión oficial arcade-storytelling de Microsoft (licencia MIT).
 */
//% block="Historia" color="#b36634" icon=""
//% groups='["Escenas", "Diálogos", "Opciones", "Movimiento", "Pantallas", "Ajustes", "Avanzado"]'
namespace historia {

    // ------------------------------------------------------------------
    // Opciones (menús desplegables de los bloques)
    // ------------------------------------------------------------------

    export enum EfectoSaltear {
        //% block="fundido"
        Fundido,
        //% block="sin efecto"
        SinEfecto,
        //% block="cortina"
        Cortina,
        //% block="barrido"
        Barrido,
        //% block="círculo"
        Circulo,
        //% block="persianas"
        Persianas,
        //% block="pixelado"
        Pixelado
    }

    export enum Boton {
        //% block="A"
        A,
        //% block="B"
        B,
        //% block="ninguno"
        Ninguno
    }

    export enum TamanoCaja {
        //% block="chica"
        Chica,
        //% block="mediana"
        Mediana,
        //% block="grande"
        Grande,
        //% block="pantalla completa"
        PantallaCompleta
    }

    export enum TamanoLetra {
        //% block="normal"
        Normal,
        //% block="grande"
        Grande
    }

    export enum Posicion {
        //% block="abajo"
        Abajo,
        //% block="arriba"
        Arriba,
        //% block="centro"
        Centro
    }

    export enum Velocidad {
        //% block="muy lenta"
        MuyLenta = 4,
        //% block="lenta"
        Lenta = 8,
        //% block="normal"
        Normal = 12,
        //% block="rápida"
        Rapida = 16,
        //% block="muy rápida"
        MuyRapida = 20
    }

    // ------------------------------------------------------------------
    // Estado de las escenas
    // ------------------------------------------------------------------

    let escenaActual: string = null;
    let saltearPendientes: string[] = [];
    let saltearCadena = false;          // "saltear todas": saltea las escenas encadenadas
    let finUltimaEscena = -100000;      // momento en que terminó la última escena
    let efectoSaltear = EfectoSaltear.Fundido;
    let botonPasar = Boton.A;
    let botonSaltear = Boton.B;

    // estilo de diálogo
    let caja = TamanoCaja.Mediana;
    // caja a medida (si cajaAMedida es verdadero, se usan estas medidas)
    let cajaAMedida = false;
    let medidaAncho = 150;
    let medidaAlto = 44;
    let medidaIzquierda = 5;
    let medidaArriba = 72;
    let letra = TamanoLetra.Normal;
    let posicion = Posicion.Abajo;
    let colorTexto = 15;
    let colorFondo = 1;
    let velocidad = Velocidad.Normal;

    // ------------------------------------------------------------------
    // Congelar al jugador durante una escena
    // ------------------------------------------------------------------

    class CallbackGuardado {
        constructor(public h: controller.ButtonHandler, public cb: () => void) { }
    }

    let escenaCongelada: scene.Scene = null;
    let controlGuardado: controller.ControlledSprite[][] = null;
    let botonesGuardados: CallbackGuardado[] = [];

    function congelar() {
        const sc = game.currentScene();
        escenaCongelada = sc;
        // 1) el jugador deja de moverse con los botones
        controlGuardado = sc.controlledSprites;
        sc.controlledSprites = [];
        if (controlGuardado) {
            for (const lista of controlGuardado) {
                if (!lista) continue;
                for (const cs of lista) {
                    cs.s.vx = 0;
                    cs.s.vy = 0;
                }
            }
        }
        // 2) los eventos de botones del juego ("al presionar A") se silencian
        botonesGuardados = [];
        for (const estado of sc.buttonEventHandlers) {
            if (!estado.user) continue;
            for (const h of estado.user) {
                if (h.callback) {
                    botonesGuardados.push(new CallbackGuardado(h, h.callback));
                    h.callback = undefined;
                }
            }
        }
    }

    function descongelar() {
        const sc = escenaCongelada;
        if (!sc) return;
        escenaCongelada = null;
        // se devuelve el control, sin perder lo que se haya agregado durante la escena
        if (controlGuardado) {
            for (let i = 0; i < controlGuardado.length; i++) {
                const viejos = controlGuardado[i];
                if (!viejos) continue;
                if (!sc.controlledSprites[i]) sc.controlledSprites[i] = [];
                const actuales = sc.controlledSprites[i];
                for (const cs of viejos) {
                    let esta = false;
                    for (const a of actuales) if (a.s === cs.s) esta = true;
                    if (!esta && !(cs.s.flags & sprites.Flag.Destroyed)) actuales.push(cs);
                }
            }
        }
        controlGuardado = null;
        for (const g of botonesGuardados) {
            if (!g.h.callback) g.h.callback = g.cb;
        }
        botonesGuardados = [];
    }

    // ------------------------------------------------------------------
    // Botones A (pasar texto) y B (saltear escena): solo durante una escena
    // ------------------------------------------------------------------

    let escenasConBotones: scene.Scene[] = [];

    function prepararBotones() {
        const sc = game.currentScene();
        if (escenasConBotones.indexOf(sc) >= 0) return;
        escenasConBotones.push(sc);
        controller.A.addEventListener(ControllerButtonEvent.Pressed, () => alPresionar(Boton.A));
        controller.B.addEventListener(ControllerButtonEvent.Pressed, () => alPresionar(Boton.B));
    }

    function alPresionar(b: Boton) {
        if (!escenaActual) return; // fuera de las escenas no hacen nada
        if (historia.menu.isMenuOpen()) return;
        if (b === botonSaltear) {
            saltearEscenaActual();
        } else if (b === botonPasar) {
            pasarTexto();
        }
    }

    function pasarTexto() {
        const t = _tareaActual();
        if (t && t instanceof Bubble) (t as Bubble).saltarPagina();
    }

    // ------------------------------------------------------------------
    // Efectos de transición al saltear (fundido, cortina, barrido, círculo,
    // persianas, pixelado), dibujados por encima de todo
    // ------------------------------------------------------------------

    const PASOS = 6;          // pasos para tapar la pantalla (y para destaparla)
    const MS_POR_PASO = 50;
    let paso = 0;             // 0 = pantalla libre, PASOS = pantalla tapada
    let efectoEnCurso = EfectoSaltear.Fundido;
    let renderFundido: scene.Renderable = null;
    let fundidoOscuro = false;
    let fundiendo = false;

    const PATRON = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

    function dibujarEfecto(target: Image) {
        if (paso <= 0) return;
        const W = target.width;
        const H = target.height;
        if (paso >= PASOS && efectoEnCurso !== EfectoSaltear.Pixelado) {
            target.fill(15);
            return;
        }
        if (efectoEnCurso === EfectoSaltear.Cortina) {
            const h = Math.idiv(H * paso, PASOS * 2) + 1;
            target.fillRect(0, 0, W, h, 15);
            target.fillRect(0, H - h, W, h, 15);
        } else if (efectoEnCurso === EfectoSaltear.Barrido) {
            target.fillRect(0, 0, Math.idiv(W * paso, PASOS), H, 15);
        } else if (efectoEnCurso === EfectoSaltear.Circulo) {
            const cx = W >> 1;
            const cy = H >> 1;
            const rMax = Math.sqrt(cx * cx + cy * cy) + 1;
            const r = rMax * (PASOS - paso) / PASOS;
            for (let y = 0; y < H; y++) {
                const dy = y - cy;
                if (Math.abs(dy) >= r) {
                    target.fillRect(0, y, W, 1, 15);
                } else {
                    const dx = Math.sqrt(r * r - dy * dy) | 0;
                    target.fillRect(0, y, cx - dx, 1, 15);
                    target.fillRect(cx + dx, y, W - cx - dx, 1, 15);
                }
            }
        } else if (efectoEnCurso === EfectoSaltear.Persianas) {
            const franja = Math.max(4, Math.idiv(H, 12));
            const lleno = Math.idiv(franja * paso, PASOS) + 1;
            for (let y = 0; y < H; y += franja) target.fillRect(0, y, W, lleno, 15);
        } else if (efectoEnCurso === EfectoSaltear.Pixelado) {
            if (paso >= PASOS) {
                target.fill(15);
                return;
            }
            // bloques cada vez más grandes: 2, 4, 8, 16, 32 píxeles
            const b = 1 << paso;
            for (let y = 0; y < H; y += b) {
                for (let x = 0; x < W; x += b) {
                    target.fillRect(x, y, b, b, target.getPixel(x, y));
                }
            }
        } else {
            // fundido: trama cada vez más densa
            const limite = Math.idiv(paso * 16, PASOS);
            for (let y = 0; y < H; y++) {
                for (let x = 0; x < W; x++) {
                    if (PATRON[(x & 3) + ((y & 3) << 2)] < limite) target.setPixel(x, y, 15);
                }
            }
        }
    }

    function asegurarRender() {
        if (renderFundido) return;
        renderFundido = scene.createRenderable(scene.HUD_Z + 50, (target: Image, camera: scene.Camera) => {
            dibujarEfecto(target);
        });
    }

    function oscurecer() {
        efectoEnCurso = efectoSaltear;
        asegurarRender();
        for (let n = 1; n <= PASOS; n++) {
            paso = n;
            pause(MS_POR_PASO);
        }
    }

    function aclarar() {
        for (let n = PASOS - 1; n >= 0; n--) {
            paso = n;
            pause(MS_POR_PASO);
        }
        if (renderFundido) {
            renderFundido.destroy();
            renderFundido = null;
        }
    }

    // ------------------------------------------------------------------
    // ESCENAS
    // ------------------------------------------------------------------

    /**
     * Empieza una escena (una cinemática). Los bloques de adentro se ejecutan
     * en orden, uno después del otro, y los bloques que estén DEBAJO de este
     * esperan a que la escena termine. Durante la escena el jugador no se puede
     * mover y los botones del juego no funcionan: A pasa el texto y B saltea la escena.
     * @param nombre un nombre para la escena, para poder saltearla, eg: "intro"
     */
    //% blockId=historia_iniciar_escena
    //% block="iniciar escena $nombre"
    //% nombre.defl="intro"
    //% handlerStatement=1
    //% help=github:arcade-history/docs/iniciar-escena
    //% group="Escenas" weight=100 blockGap=8
    export function iniciarEscena(nombre: string, escena: () => void) {
        prepararBotones();
        // si ya hay otra escena en curso, esta espera su turno
        pauseUntil(() => !escenaActual);
        escenaActual = nombre || "escena";
        _comenzarEscena();
        congelar();

        // ¿hay que saltearla?
        const i = saltearPendientes.indexOf(escenaActual);
        if (i >= 0) {
            saltearPendientes.removeAt(i);
            _cancelarEscena();
        } else if (saltearCadena && control.millis() - finUltimaEscena < 250) {
            _cancelarEscena();
        } else {
            saltearCadena = false;
        }

        escena();

        // si se salteó con fundido, se vuelve a aclarar la pantalla
        if (fundiendo || fundidoOscuro) {
            pauseUntil(() => !fundiendo);
            fundidoOscuro = false;
            aclarar();
        }
        historia.clearAllText();
        _terminarEscena();
        descongelar();
        escenaActual = null;
        finUltimaEscena = control.millis();
    }

    /**
     * Saltea la escena que se está mostrando: se omiten sus diálogos, opciones,
     * esperas y movimientos, y el juego sigue con lo que está debajo de
     * "iniciar escena". Los demás bloques de la escena (crear sprites, cambiar
     * el mapa...) sí se ejecutan, al instante, para que todo quede como al final.
     */
    //% blockId=historia_saltear_actual
    //% block="saltear escena actual"
    //% help=github:arcade-history/docs/saltear-escena
    //% group="Escenas" weight=95 blockGap=8
    export function saltearEscenaActual() {
        if (!escenaActual || _escenaCancelada() || fundiendo) return;
        if (efectoSaltear !== EfectoSaltear.SinEfecto) {
            fundiendo = true;
            control.runInParallel(() => {
                oscurecer();
                fundidoOscuro = true;
                _cancelarEscena();
                fundiendo = false;
            });
        } else {
            _cancelarEscena();
        }
    }

    /**
     * Saltea las escenas con estos nombres: la que se está mostrando (si es una
     * de ellas) y las que empiecen después. Usá el + para agregar más nombres.
     */
    //% blockId=historia_saltear_escenas
    //% block="saltear escenas $n1 ||$n2 $n3 $n4 $n5"
    //% n1.defl="intro"
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/saltear-escenas
    //% group="Escenas" weight=90 blockGap=8
    export function saltearEscenas(n1: string, n2?: string, n3?: string, n4?: string, n5?: string) {
        const nombres = [n1, n2, n3, n4, n5];
        let actual = false;
        for (const n of nombres) {
            if (!n) continue;
            if (n === escenaActual) actual = true;
            else if (saltearPendientes.indexOf(n) < 0) saltearPendientes.push(n);
        }
        if (actual) saltearEscenaActual();
    }

    /**
     * Saltea la escena actual y todas las que estén una debajo de la otra
     * a continuación (por ejemplo: intro, presentación y tutorial seguidas).
     * Las escenas que empiecen más tarde en el juego se muestran normalmente.
     */
    //% blockId=historia_saltear_todas
    //% block="saltear todas las escenas"
    //% help=github:arcade-history/docs/saltear-todas
    //% group="Escenas" weight=85 blockGap=8
    export function saltearTodas() {
        saltearCadena = true;
        finUltimaEscena = control.millis();
        saltearEscenaActual();
    }

    /**
     * Elige cómo se ve el salto al saltear una escena: fundido (la pantalla se
     * oscurece), cortina (se cierra desde arriba y abajo), barrido (de izquierda
     * a derecha), círculo (se cierra hacia el centro), persianas (franjas),
     * pixelado (la imagen se pixela hasta quedar negra) o sin efecto (de golpe).
     */
    //% blockId=historia_efecto_saltear
    //% block="al saltear una escena usar $efecto"
    //% help=github:arcade-history/docs/efecto-saltear
    //% group="Escenas" weight=80 blockGap=8
    export function alSaltearUsar(efecto: EfectoSaltear) {
        efectoSaltear = efecto;
    }

    /**
     * Elige qué botón pasa el texto (muestra la página entera o pasa a la
     * siguiente) y qué botón saltea la escena. Solo funcionan durante las
     * escenas: después, los botones vuelven a hacer lo que diga el juego.
     */
    //% blockId=historia_botones
    //% block="durante las escenas: botón $pasar pasa el texto y botón $saltear saltea la escena"
    //% pasar.defl=historia.Boton.A
    //% saltear.defl=historia.Boton.B
    //% help=github:arcade-history/docs/botones
    //% group="Escenas" weight=75 blockGap=8
    export function botonesDeEscena(pasar: Boton, saltear: Boton) {
        botonPasar = pasar;
        botonSaltear = saltear;
    }

    /**
     * Espera un tiempo dentro de una escena. Si la escena se saltea, no espera.
     * (Usá este bloque en lugar de "pausa" dentro de las escenas.)
     */
    //% blockId=historia_esperar
    //% block="esperar $ms ms"
    //% ms.defl=1000 ms.shadow=timePicker
    //% help=github:arcade-history/docs/esperar
    //% group="Escenas" weight=70 blockGap=8
    export function esperar(ms: number) {
        const fin = control.millis() + ms;
        pauseUntil(() => _escenaCancelada() || control.millis() >= fin);
    }

    /**
     * Verdadero mientras se está mostrando una escena.
     */
    //% blockId=historia_hay_escena
    //% block="hay una escena en curso"
    //% help=github:arcade-history/docs/hay-escena
    //% group="Escenas" weight=65
    export function hayEscenaEnCurso(): boolean {
        return !!escenaActual;
    }

    // ------------------------------------------------------------------
    // DIÁLOGOS
    // ------------------------------------------------------------------

    function fuenteElegida(): image.Font {
        return letra === TamanoLetra.Grande ? image.scaledFont(image.font8, 2) : image.font8;
    }

    /**
     * Muestra un diálogo en un cuadro de texto, letra por letra, y espera a
     * que termine. Con el + podés agregar el nombre del personaje y su retrato
     * (la imagen de su cara). El tamaño y la posición del cuadro se eligen con
     * "estilo de diálogo".
     * @param texto lo que dice el personaje, eg: "¡Hola!"
     * @param nombre el nombre del personaje (opcional)
     * @param retrato la cara del personaje, que se muestra a la izquierda (opcional)
     */
    //% blockId=historia_decir
    //% block="decir $texto||con nombre $nombre y retrato $retrato"
    //% texto.defl="¡Hola!"
    //% retrato.shadow=screen_image_picker
    //% expandableArgumentMode="enabled"
    //% expandableArgumentBreaks="1,1"
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/decir
    //% group="Diálogos" weight=100 blockGap=8
    export function decir(texto: string, nombre?: string, retrato?: Image) {
        if (_escenaCancelada()) return;

        const W = screen.width;
        const H = screen.height;
        let ancho = W - 10;
        let alto = Math.idiv(H * 37, 100);
        if (caja === TamanoCaja.Chica) { ancho = Math.idiv(W * 3, 5); alto = Math.idiv(H, 4); }
        else if (caja === TamanoCaja.Grande) { ancho = W - 10; alto = Math.idiv(H * 9, 20); }
        else if (caja === TamanoCaja.PantallaCompleta) { ancho = W - 4; alto = H - 4; }

        const fuente = fuenteElegida();
        const margenRetrato = retrato ? retrato.width + 4 : 0;
        const altoEtiqueta = nombre ? fuente.charHeight + 2 : 0;

        let arriba = 0;
        let izquierda = 0;
        if (cajaAMedida) {
            // medidas elegidas a mano, sin salirse de la pantalla
            ancho = Math.clamp(16, W, medidaAncho);
            alto = Math.clamp(fuente.charHeight + 10, H, medidaAlto);
            izquierda = Math.clamp(0, W - ancho, medidaIzquierda);
            arriba = Math.clamp(0, H - alto, medidaArriba);
        } else {
            if (retrato && alto < retrato.height + 6) alto = retrato.height + 6;
            // con letra grande, la caja crece para que entren al menos dos líneas
            if (alto < fuente.charHeight * 2 + 10 && caja !== TamanoCaja.PantallaCompleta) alto = Math.min(H - 4, fuente.charHeight * 2 + 10);
            arriba = H - alto - 4;
            if (caja === TamanoCaja.PantallaCompleta) arriba = 2;
            else if (posicion === Posicion.Arriba) arriba = 2 + altoEtiqueta;
            else if (posicion === Posicion.Centro) arriba = Math.idiv(H - alto, 2);
            izquierda = Math.idiv(W - ancho, 2);
        }

        // texto, cortado en líneas y páginas según el tamaño de la caja
        _fuenteTexto = fuente;
        const anchoTexto = ancho - margenRetrato - 8;
        const script = historia._formatText(texto, velocidad as number,
            Math.max(1, Math.idiv(anchoTexto, fuente.charWidth)),
            Math.max(1, Math.idiv(alto - 10, fuente.charHeight)));
        _fuenteTexto = null;
        script.setColors(colorTexto, 0);

        const bubble = new Bubble(TEXT_Z, true);
        bubble.setAlign(izquierda + margenRetrato + 2, arriba + 2);
        bubble.foregroundColor = colorTexto;
        bubble.backgroundColor = 0;
        bubble.pagePauseLength = script.pagePauseMillis;
        bubble.finalPagePauseLength = script.finalPagePauseLength;
        bubble.startMessage(script.pages);

        const fondo = new RectangleSprite(TEXT_Z - 1);
        fondo.setColor(colorFondo);
        fondo.setDimensions(ancho, alto);
        fondo.left = izquierda;
        fondo.top = arriba;
        fondo.attachToTask(bubble);

        if (retrato) {
            const cara = new IconSprite(TEXT_Z + 1);
            cara.setIcon(retrato);
            cara.left = izquierda + 3;
            cara.top = arriba + Math.idiv(alto - retrato.height, 2);
            cara.attachToTask(bubble);
        }

        if (nombre) {
            const pad = 1;
            const etiqueta = new TextSprite(TEXT_Z + 2);
            etiqueta.setText(nombre);
            etiqueta.fuente = fuente;
            etiqueta.left = izquierda + 3;
            etiqueta.top = arriba - etiqueta.getHeight() - pad;
            // si no hay lugar arriba de la caja, el nombre va debajo
            if (etiqueta.top - pad < 0) etiqueta.top = arriba + alto + pad;
            etiqueta.attachToTask(bubble);
            const fondoEtiqueta = new RectangleSprite(TEXT_Z + 1);
            fondoEtiqueta.setDimensions(etiqueta.getWidth() + (pad << 1), etiqueta.getHeight() + (pad << 1));
            fondoEtiqueta.setColor(6);
            fondoEtiqueta.left = etiqueta.left - pad;
            fondoEtiqueta.top = etiqueta.top - pad;
            fondoEtiqueta.attachToTask(bubble);
        }

        _fijarTareaActual(bubble);
        _pauseUntilTaskIsComplete(bubble);
        if (_escenaCancelada()) bubble.destroy();
    }

    /**
     * Elige cómo se ven los diálogos del bloque "decir": el tamaño de la caja,
     * el tamaño de la letra y dónde aparece. Se pone una vez, por ejemplo en
     * "al iniciar", y vale para todos los diálogos. Recomendado para 160x120:
     * caja mediana, letra normal, abajo.
     */
    //% blockId=historia_estilo
    //% block="estilo de diálogo: caja $tamano letra $tamanoLetra posición $pos"
    //% tamano.defl=historia.TamanoCaja.Mediana
    //% tamanoLetra.defl=historia.TamanoLetra.Normal
    //% pos.defl=historia.Posicion.Abajo
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/estilo-dialogo
    //% group="Diálogos" weight=95 blockGap=8
    export function estiloDeDialogo(tamano: TamanoCaja, tamanoLetra: TamanoLetra, pos: Posicion) {
        cajaAMedida = false;
        caja = tamano;
        letra = tamanoLetra;
        posicion = pos;
    }

    /**
     * Elige a mano el tamaño y el lugar de la caja de los diálogos del bloque
     * "decir": el ancho y el alto en píxeles, y dónde está su esquina de arriba
     * a la izquierda (izquierda = x, arriba = y). La caja nunca se sale de la
     * pantalla. La letra sigue siendo la elegida en "estilo de diálogo".
     * Para volver a los tamaños predefinidos, usá "estilo de diálogo".
     * Ejemplo para 160x120: ancho 150, alto 44, izquierda 5, arriba 72.
     */
    //% blockId=historia_caja_medida
    //% block="caja de diálogo a medida: ancho $ancho alto $alto izquierda $x arriba $y"
    //% ancho.defl=150 alto.defl=44 x.defl=5 y.defl=72
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/caja-a-medida
    //% group="Diálogos" weight=93 blockGap=8
    export function cajaDeDialogoAMedida(ancho: number, alto: number, x: number, y: number) {
        cajaAMedida = true;
        medidaAncho = ancho;
        medidaAlto = alto;
        medidaIzquierda = x;
        medidaArriba = y;
    }

    /**
     * Elige los colores del texto y del fondo de los diálogos.
     */
    //% blockId=historia_colores
    //% block="colores de diálogo: texto $texto fondo $fondo"
    //% texto.shadow=colorindexpicker texto.defl=15
    //% fondo.shadow=colorindexpicker fondo.defl=1
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/colores-dialogo
    //% group="Diálogos" weight=90 blockGap=8
    export function coloresDeDialogo(texto: number, fondo: number) {
        colorTexto = texto;
        colorFondo = fondo;
    }

    /**
     * Muestra un globo de texto sobre un sprite, letra por letra, y espera a que termine.
     */
    //% blockId=historia_sprite_dice
    //% block="$sprite dice $texto"
    //% sprite.shadow=variables_get sprite.defl=mySprite
    //% texto.defl=":)"
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/sprite-dice
    //% group="Diálogos" weight=85 blockGap=8
    export function spriteDice(sprite: Sprite, texto: string) {
        if (_escenaCancelada()) return;
        const script = historia._formatText(texto, velocidad as number);
        script.setColors(colorTexto, colorFondo);
        historia.spriteSayScript(sprite, script);
    }

    /**
     * Escribe un texto en un lugar de la pantalla (x, y), letra por letra, y espera a que termine.
     */
    //% blockId=historia_escribir
    //% block="escribir $texto en x $x y $y"
    //% texto.defl="Capítulo 1"
    //% x.defl=80 y.defl=60
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/escribir
    //% group="Diálogos" weight=80 blockGap=8
    export function escribir(texto: string, x: number, y: number) {
        if (_escenaCancelada()) return;
        const script = historia._formatText(texto, velocidad as number);
        script.setColors(colorTexto, colorFondo);
        historia.printScript(script, x, y, TEXT_Z, false, true);
    }

    /**
     * Borra todos los textos de Historia que estén en la pantalla.
     */
    //% blockId=historia_borrar_textos
    //% block="borrar textos de la pantalla"
    //% help=github:arcade-history/docs/borrar-textos
    //% group="Diálogos" weight=75
    export function borrarTextos() {
        historia.clearAllText();
    }

    // ------------------------------------------------------------------
    // OPCIONES DEL JUGADOR
    // ------------------------------------------------------------------

    /**
     * Muestra una lista de opciones y espera a que el jugador elija una
     * (con las flechas y el botón A). Usalo dentro de "iniciar escena".
     * Después, preguntá con "última respuesta es".
     */
    //% blockId=historia_opciones
    //% block="mostrar opciones $o1 $o2 ||$o3 $o4 $o5"
    //% o1.defl="Sí" o2.defl="No"
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/mostrar-opciones
    //% group="Opciones" weight=100 blockGap=8
    export function mostrarOpciones(o1: string, o2: string, o3?: string, o4?: string, o5?: string) {
        const opciones = [o1];
        if (o2) opciones.push(o2);
        if (o3) opciones.push(o3);
        if (o4) opciones.push(o4);
        if (o5) opciones.push(o5);
        _mostrarMenu(opciones);
    }

    /**
     * Verdadero si la última opción elegida es este texto.
     */
    //% blockId=historia_ultima_es
    //% block="última respuesta es $opcion"
    //% opcion.defl="Sí"
    //% help=github:arcade-history/docs/ultima-respuesta-es
    //% group="Opciones" weight=90 blockGap=8
    export function ultimaRespuestaEs(opcion: string): boolean {
        return _ultimaRespuesta() === opcion;
    }

    /**
     * El texto de la última opción que eligió el jugador.
     */
    //% blockId=historia_ultima
    //% block="última respuesta"
    //% help=github:arcade-history/docs/ultima-respuesta
    //% group="Opciones" weight=85 blockGap=8
    export function ultimaRespuesta(): string {
        return _ultimaRespuesta() || "";
    }

    /**
     * Verdadero mientras el menú de opciones está abierto.
     */
    //% blockId=historia_menu_abierto
    //% block="menú de opciones abierto"
    //% help=github:arcade-history/docs/menu-abierto
    //% group="Opciones" weight=80
    export function menuAbierto(): boolean {
        return historia.menu.isMenuOpen();
    }

    // ------------------------------------------------------------------
    // MOVIMIENTO EN ESCENAS
    // ------------------------------------------------------------------

    /**
     * Mueve un sprite en línea recta hasta una posición (x, y) de la pantalla
     * y espera a que llegue. Si hay muros en el camino, al final aparece en el
     * destino. Si la escena se saltea, el sprite aparece directamente en el destino.
     */
    //% blockId=historia_mover
    //% block="mover $sprite a x $x y $y con velocidad $vel"
    //% sprite.shadow=variables_get sprite.defl=mySprite
    //% vel.defl=60
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/mover
    //% group="Movimiento" weight=100 blockGap=8
    export function mover(sprite: Sprite, x: number, y: number, vel: number) {
        if (!sprite) return;
        if (!_escenaCancelada() && vel > 0) {
            historia.spriteMoveToLocation(sprite, x, y, vel);
        }
        if (_escenaCancelada()) {
            historia.cancelSpriteMovement(sprite);
            sprite.vx = 0;
            sprite.vy = 0;
            sprite.setPosition(x, y);
        }
    }

    /**
     * Mueve un sprite hasta una baldosa del mapa (columna, fila) y espera a que llegue.
     */
    //% blockId=historia_mover_baldosa
    //% block="mover $sprite a la baldosa columna $col fila $fila con velocidad $vel"
    //% sprite.shadow=variables_get sprite.defl=mySprite
    //% vel.defl=60
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/mover-baldosa
    //% group="Movimiento" weight=95 blockGap=8
    export function moverABaldosa(sprite: Sprite, col: number, fila: number, vel: number) {
        const lugar = tiles.getTileLocation(col, fila);
        mover(sprite, lugar.x, lugar.y, vel);
    }

    /**
     * Detiene el movimiento que esté haciendo un sprite con "mover".
     */
    //% blockId=historia_detener
    //% block="detener movimiento de $sprite"
    //% sprite.shadow=variables_get sprite.defl=mySprite
    //% help=github:arcade-history/docs/detener
    //% group="Movimiento" weight=90
    export function detenerMovimiento(sprite: Sprite) {
        historia.cancelSpriteMovement(sprite);
    }

    // ------------------------------------------------------------------
    // PANTALLAS
    // ------------------------------------------------------------------

    /**
     * Guarda todo el juego tal como está (sprites, mapa, fondo, puntaje en
     * pantalla, eventos) y abre una pantalla vacía. Útil para títulos, menús,
     * créditos o un inventario. Para volver al juego, usá "volver a la pantalla anterior".
     * Ojo: los eventos ("al presionar A", "al chocar") hay que volver a ponerlos
     * en la pantalla nueva si se necesitan allí.
     */
    //% blockId=historia_abrir_pantalla
    //% block="abrir pantalla nueva"
    //% help=github:arcade-history/docs/abrir-pantalla
    //% group="Pantallas" weight=100 blockGap=8
    export function abrirPantallaNueva() {
        game.pushScene();
    }

    /**
     * Cierra la pantalla actual y vuelve al juego exactamente como estaba
     * cuando se usó "abrir pantalla nueva".
     */
    //% blockId=historia_volver_pantalla
    //% block="volver a la pantalla anterior"
    //% help=github:arcade-history/docs/volver-pantalla
    //% group="Pantallas" weight=95 blockGap=8
    export function volverPantallaAnterior() {
        game.popScene();
    }

    /**
     * Borra todo lo que hay en la pantalla nueva (sprites, mapa, eventos)
     * y la deja vacía otra vez. El juego guardado no se toca.
     * Solo tiene sentido después de "abrir pantalla nueva".
     */
    //% blockId=historia_vaciar_pantalla
    //% block="vaciar pantalla nueva"
    //% help=github:arcade-history/docs/vaciar-pantalla
    //% group="Pantallas" weight=90
    export function vaciarPantallaNueva() {
        game.popScene();
        game.pushScene();
    }

    // ------------------------------------------------------------------
    // AJUSTES
    // ------------------------------------------------------------------

    /**
     * Velocidad con la que se escriben las letras de los textos.
     */
    //% blockId=historia_velocidad
    //% block="velocidad del texto $v"
    //% v.defl=historia.Velocidad.Normal
    //% help=github:arcade-history/docs/velocidad-texto
    //% group="Ajustes" weight=100 blockGap=8
    export function velocidadDelTexto(v: Velocidad) {
        velocidad = v;
    }

    /**
     * Cuánto tiempo queda cada página de texto en pantalla antes de pasar a la
     * siguiente, y cuánto la última página.
     */
    //% blockId=historia_pausa_paginas
    //% block="pausa entre páginas $ms ms y en la última página $msFinal ms"
    //% ms.defl=1000 msFinal.defl=1000
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/pausa-paginas
    //% group="Ajustes" weight=95 blockGap=8
    export function pausaEntrePaginas(ms: number, msFinal: number) {
        historia.setPagePauseLength(ms, msFinal);
    }

    /**
     * Activa o desactiva el sonido de las letras al escribirse.
     */
    //% blockId=historia_sonido
    //% block="sonido del texto $activado"
    //% activado.shadow=toggleOnOff activado.defl=true
    //% help=github:arcade-history/docs/sonido-texto
    //% group="Ajustes" weight=90
    export function sonidoDelTexto(activado: boolean) {
        historia.setSoundEnabled(activado);
    }

    // ------------------------------------------------------------------
    // AVANZADO: guiones (textos armados línea por línea)
    // ------------------------------------------------------------------

    /**
     * Crea un guion vacío: un texto que se arma línea por línea, con
     * velocidades y páginas distintas. Después se muestra con "escribir guion"
     * o "sprite dice guion".
     */
    //% blockId=historia_crear_guion
    //% block="crear guion vacío"
    //% blockSetVariable=guion
    //% help=github:arcade-history/docs/guiones
    //% group="Avanzado" weight=100 blockGap=8
    export function crearGuion(): Script {
        const g = historia.createEmptyScript();
        g.setColors(colorTexto, colorFondo);
        return g;
    }

    /**
     * Agrega una línea al guion, con su propia velocidad.
     */
    //% blockId=historia_guion_linea
    //% block="$guion agregar línea $texto velocidad $v"
    //% guion.shadow=variables_get guion.defl=guion
    //% texto.defl="..."
    //% v.defl=historia.Velocidad.Normal
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/guiones
    //% group="Avanzado" weight=95 blockGap=8
    export function guionAgregarLinea(guion: Script, texto: string, v: Velocidad) {
        if (guion) guion.addLineToCurrentPage(texto, v as number);
    }

    /**
     * Las próximas líneas del guion van en una página nueva.
     */
    //% blockId=historia_guion_pagina
    //% block="$guion empezar página nueva"
    //% guion.shadow=variables_get guion.defl=guion
    //% help=github:arcade-history/docs/guiones
    //% group="Avanzado" weight=90 blockGap=8
    export function guionPaginaNueva(guion: Script) {
        if (guion) guion.newPage();
    }

    /**
     * Elige los colores del texto y del fondo del guion.
     */
    //% blockId=historia_guion_colores
    //% block="$guion colores: texto $texto fondo $fondo"
    //% guion.shadow=variables_get guion.defl=guion
    //% texto.shadow=colorindexpicker texto.defl=15
    //% fondo.shadow=colorindexpicker fondo.defl=1
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/guiones
    //% group="Avanzado" weight=85 blockGap=8
    export function guionColores(guion: Script, texto: number, fondo: number) {
        if (guion) guion.setColors(texto, fondo);
    }

    /**
     * Cuánto tiempo queda cada página del guion antes de pasar a la siguiente.
     */
    //% blockId=historia_guion_pausa
    //% block="$guion pausa de $ms ms al final de cada página"
    //% guion.shadow=variables_get guion.defl=guion
    //% ms.defl=1000
    //% help=github:arcade-history/docs/guiones
    //% group="Avanzado" weight=80 blockGap=8
    export function guionPausa(guion: Script, ms: number) {
        if (guion) guion.setPagePauseLength(ms);
    }

    /**
     * Muestra el guion en un lugar de la pantalla (x, y) y espera a que termine.
     */
    //% blockId=historia_escribir_guion
    //% block="escribir guion $guion en x $x y $y"
    //% guion.shadow=variables_get guion.defl=guion
    //% x.defl=80 y.defl=60
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/guiones
    //% group="Avanzado" weight=75 blockGap=8
    export function escribirGuion(guion: Script, x: number, y: number) {
        if (!guion || _escenaCancelada()) return;
        historia.printScript(guion, x, y, TEXT_Z, false, true);
    }

    /**
     * Muestra el guion en un globo sobre un sprite y espera a que termine.
     */
    //% blockId=historia_sprite_dice_guion
    //% block="$sprite dice guion $guion"
    //% sprite.shadow=variables_get sprite.defl=mySprite
    //% guion.shadow=variables_get guion.defl=guion
    //% inlineInputMode=inline
    //% help=github:arcade-history/docs/guiones
    //% group="Avanzado" weight=70
    export function spriteDiceGuion(sprite: Sprite, guion: Script) {
        if (!guion || _escenaCancelada()) return;
        historia.spriteSayScript(sprite, guion);
    }
}
