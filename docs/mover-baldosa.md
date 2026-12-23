# mover a la baldosa

Como "mover a x y", pero el destino es una **baldosa del mapa** (columna y fila). El sprite queda en el centro de esa baldosa.

## Ejemplo

```blocks
let guardia = sprites.create(img`
    . 2 2 .
    2 2 2 2
    2 2 2 2
    . 2 2 .
`, SpriteKind.Enemy)
historia.iniciarEscena("guardia", function () {
    historia.moverABaldosa(guardia, 5, 3, 40)
})
```
