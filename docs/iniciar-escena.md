# iniciar escena

Empieza una **escena**: una parte del juego que se cuenta como una película (una intro, una charla con un personaje, el final de un nivel).

Los bloques de adentro se ejecutan **en orden**, uno después del otro: primero un diálogo, cuando termina el siguiente, y así. Los bloques que están **debajo** de "iniciar escena" esperan a que la escena termine.

Mientras la escena está en curso:
* El jugador **no se puede mover** y los botones del juego (por ejemplo "al presionar A") **no funcionan**.
* El botón **A pasa el texto** y el botón **B saltea la escena** (se puede cambiar con el bloque de botones).

Cuando la escena termina, todo vuelve a funcionar como antes.

El **nombre** sirve para poder saltear esa escena más tarde con "saltear escenas".

## Ejemplo

```blocks
historia.iniciarEscena("intro", function () {
    historia.decir("Hace mucho tiempo, en un reino lejano...")
    historia.decir("¡Hola! Soy Ana.", "Ana")
})
game.splash("¡Empieza el juego!")
```

## Para tener en cuenta

* Poné varias escenas una debajo de la otra para encadenarlas (por ejemplo "intro" y después "tutorial").
* Dentro de una escena usá "esperar" de Historia en lugar de "pausa": así, si la escena se saltea, no queda esperando.
* Si otra escena ya está en curso, la nueva espera su turno.
