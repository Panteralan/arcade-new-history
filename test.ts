// Ejemplo de arcade-history: una intro con dos escenas, una pregunta y el juego.
// Este archivo no se incluye en los proyectos que usan la extensión.

const anaCara = img`
    . . . . f f f f . . . .
    . . f f e e e e f f . .
    . f e e e e e e e e f .
    f e e d d d d d d e e f
    f e d f d d d d f d e f
    f e d d d d d d d d e f
    f e d d d 2 2 d d d e f
    . f e d d d d d d e f .
    . . f f e e e e f f . .
    . . . . f f f f . . . .
`
scene.setBackgroundColor(7)
const heroe = sprites.create(img`
    . 8 8 8 8 .
    8 8 8 8 8 8
    8 1 8 8 1 8
    8 8 8 8 8 8
    . 8 8 8 8 .
`, SpriteKind.Player)
heroe.setPosition(20, 60)
controller.moveSprite(heroe)
const ana = sprites.create(img`
    . 2 2 2 2 .
    2 2 2 2 2 2
    2 1 2 2 1 2
    2 2 2 2 2 2
    . 2 2 2 2 .
`, SpriteKind.Enemy)
ana.setPosition(140, 60)

historia.estiloDeDialogo(historia.TamanoCaja.Mediana, historia.TamanoLetra.Normal, historia.Posicion.Abajo)

// escena 1: la llegada (B la saltea, A pasa el texto)
historia.iniciarEscena("intro", function () {
    historia.escribir("Capítulo 1", 80, 30)
    historia.esperar(800)
    historia.mover(ana, 100, 60, 40)
    historia.decir("¡Hola, viajero! Bienvenido al pueblo. Mañana hay una fiesta y necesitamos ayuda.", "Ana", anaCara)
})

// escena 2: la pregunta
historia.iniciarEscena("pregunta", function () {
    historia.decir("¿Nos vas a ayudar?", "Ana", anaCara)
    historia.mostrarOpciones("¡Claro!", "Ahora no")
    if (historia.ultimaRespuestaEs("¡Claro!")) {
        historia.decir("¡Genial! Buscá las monedas del pueblo.", "Ana", anaCara)
    } else {
        historia.decir("Bueno, si cambiás de idea, acá estoy.", "Ana", anaCara)
    }
})

// después de las escenas empieza el juego: ahora sí el jugador se mueve
// y el botón A hace lo que diga el juego
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    heroe.sayText("¡Hola!", 500)
})
