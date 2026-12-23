# saltear escena actual

Saltea la escena que se está mostrando. Los **diálogos, opciones, esperas y movimientos** de Historia se omiten, y el juego sigue con lo que está debajo de "iniciar escena".

Los **demás bloques** de la escena (crear sprites, cambiar el mapa, cambiar el puntaje...) **sí se ejecutan**, al instante, para que el juego quede igual que si la escena hubiera terminado normalmente.

Normalmente no hace falta usar este bloque: durante una escena, el botón **B** ya la saltea.

## Ejemplo

```blocks
controller.menu.onEvent(ControllerButtonEvent.Pressed, function () {
    historia.saltearEscenaActual()
})
```

## Para tener en cuenta

* El salto se ve con un fundido a negro. Para que sea de golpe, usá "al saltear una escena usar sin efecto".
