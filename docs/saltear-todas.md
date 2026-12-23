# saltear todas las escenas

Saltea la escena actual **y todas las que estén una debajo de la otra** a continuación. Por ejemplo, si en "al iniciar" hay tres escenas seguidas (intro, presentación y tutorial), las saltea a las tres y el juego empieza.

Las escenas que aparezcan **más tarde** en el juego (por ejemplo al llegar al jefe final) se muestran normalmente.

## Ejemplo

```blocks
historia.iniciarEscena("intro", function () {
    historia.mostrarOpciones("Ver la historia", "Saltear todo")
    if (historia.ultimaRespuestaEs("Saltear todo")) {
        historia.saltearTodas()
    }
    historia.decir("Hace mucho tiempo...")
})
historia.iniciarEscena("tutorial", function () {
    historia.decir("Usá las flechas para moverte.")
})
```
