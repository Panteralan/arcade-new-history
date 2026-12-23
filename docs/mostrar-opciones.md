# mostrar opciones

Muestra una **lista de opciones** y espera a que el jugador elija una. El jugador se mueve con las **flechas** y elige con **A**.

Con el botón **+** podés poner hasta 5 opciones.

Después, preguntá qué eligió con **última respuesta es**.

## Ejemplo

```blocks
historia.iniciarEscena("pregunta", function () {
    historia.decir("¿Querés ayudarme?", "Ana")
    historia.mostrarOpciones("Sí", "No")
    if (historia.ultimaRespuestaEs("Sí")) {
        historia.decir("¡Gracias!", "Ana")
    } else {
        historia.decir("Bueno...", "Ana")
    }
})
```

## Para tener en cuenta

* Usalo **dentro** de "iniciar escena": así el juego espera la respuesta y los botones no hacen otra cosa mientras se elige.
