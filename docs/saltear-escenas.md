# saltear escenas

Saltea las escenas con estos **nombres**. Si una de ellas se está mostrando, se saltea ahora; las demás se saltean cuando les toque empezar.

Con el botón **+** agregás más nombres (hasta 5).

## Ejemplo

```blocks
historia.saltearEscenas("intro", "tutorial")
historia.iniciarEscena("intro", function () {
    historia.decir("Esto no se va a ver")
})
historia.iniciarEscena("tutorial", function () {
    historia.decir("Esto tampoco")
})
historia.iniciarEscena("nivel 1", function () {
    historia.decir("¡Esto sí!")
})
```

## Para tener en cuenta

* Útil para que un jugador que ya vio la intro no la tenga que ver otra vez (por ejemplo, al reiniciar un nivel).
* Los nombres tienen que estar escritos exactamente igual que en "iniciar escena".
