# abrir pantalla nueva

**Guarda todo el juego** tal como está (sprites, mapa, fondo, eventos) y abre una **pantalla vacía**. Es útil para un título, un menú, los créditos o un inventario.

Para volver al juego, usá **volver a la pantalla anterior**: todo vuelve a estar exactamente como estaba.

## Ejemplo

```blocks
controller.menu.onEvent(ControllerButtonEvent.Pressed, function () {
    historia.abrirPantallaNueva()
    scene.setBackgroundColor(15)
    historia.iniciarEscena("inventario", function () {
        historia.escribir("Inventario vacío", 80, 60)
        historia.esperar(1500)
    })
    historia.volverPantallaAnterior()
})
```

## Para tener en cuenta

* En la pantalla nueva no hay eventos: si necesitás "al presionar A" ahí, tenés que ponerlo después de abrirla.
