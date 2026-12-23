# hay una escena en curso

Es **verdadero** mientras se está mostrando una escena y **falso** cuando no.

Sirve para que algo del juego no pase durante las escenas, por ejemplo que los enemigos no se muevan.

## Ejemplo

```blocks
game.onUpdateInterval(1000, function () {
    if (!(historia.hayEscenaEnCurso())) {
        info.changeScoreBy(1)
    }
})
```
