# mover a x y

Mueve un sprite **en línea recta** hasta una posición (x, y) a la velocidad indicada, y **espera a que llegue** antes de seguir.

* Si hay **muros** en el camino, el sprite intenta avanzar y al final **aparece en el destino**.
* Si la escena **se saltea**, el sprite aparece directamente en el destino.
* Un sprite solo puede hacer un movimiento a la vez.

## Ejemplo

```blocks
let caballero = sprites.create(img`
    . 8 8 .
    8 8 8 8
    8 8 8 8
    . 8 8 .
`, SpriteKind.Player)
caballero.setPosition(10, 60)
historia.iniciarEscena("llegada", function () {
    historia.mover(caballero, 80, 60, 50)
    historia.spriteDice(caballero, "¡Llegué!")
})
```

## Para tener en cuenta

* La velocidad está en píxeles por segundo: 50 es tranquilo, 100 es rápido.
