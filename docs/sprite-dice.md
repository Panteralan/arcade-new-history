# dice

Muestra un **globo de texto** sobre un sprite, letra por letra, y espera a que termine. El globo sigue al sprite si se mueve.

## Ejemplo

```blocks
let gato = sprites.create(img`
    e e . . . e e
    e e e e e e e
    e f e e e f e
    e e e e e e e
    . e e e e e .
`, SpriteKind.Player)
historia.iniciarEscena("gato", function () {
    historia.spriteDice(gato, "¡Miau!")
})
```
