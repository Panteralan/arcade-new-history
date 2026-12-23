# decir

Muestra un **diálogo** en un cuadro de texto, letra por letra, y **espera** a que termine antes de seguir con el próximo bloque.

Con el botón **+** podés agregar:
* el **nombre** del personaje, que aparece arriba del cuadro;
* su **retrato**: una imagen de su cara, que aparece a la izquierda del texto.

Si el texto no entra en el cuadro, se divide en varias páginas. El jugador puede pasar las páginas con el botón **A**.

El tamaño, la letra y la posición del cuadro se eligen con **estilo de diálogo**.

## Ejemplo

```blocks
historia.iniciarEscena("charla", function () {
    historia.decir("¡Bienvenido a mi tienda!", "Vendedor", img`
        . . f f f f . .
        . f e e e e f .
        f e d d d d e f
        f d f d d f d f
        f d d d d d d f
        . f d 2 2 d f .
        . . f f f f . .
    `)
})
```

## Para tener en cuenta

* Para escribir en dos líneas, poné \\n donde quieras cortar.
* Los acentos, la ñ, ¿ y ¡ se ven bien.
