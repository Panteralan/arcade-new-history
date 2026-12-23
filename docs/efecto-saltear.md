# al saltear una escena usar

Elige cómo se ve el salto cuando se saltea una escena. Hay 7 efectos:

| Efecto | Cómo se ve |
|---|---|
| **fundido** | La pantalla se oscurece con una trama y vuelve a aparecer. Es el que viene elegido. |
| **cortina** | Dos barras negras se cierran desde arriba y desde abajo, y se abren. |
| **barrido** | La pantalla se tapa de izquierda a derecha y se destapa. |
| **círculo** | Un círculo negro se cierra hacia el centro y se vuelve a abrir, como en los juegos clásicos. |
| **persianas** | Franjas horizontales que se van llenando, como una persiana. |
| **pixelado** | La imagen se pixela cada vez más hasta quedar negra, y vuelve. |
| **sin efecto** | El salto es inmediato. |

El efecto tarda menos de medio segundo en tapar la pantalla y lo mismo en destaparla.

## Ejemplo

```blocks
historia.alSaltearUsar(historia.EfectoSaltear.Circulo)
historia.iniciarEscena("intro", function () {
    historia.decir("Apretá B para saltear esta escena.")
})
```

## Para tener en cuenta

* El pixelado es el que más trabaja: con resoluciones grandes (640x480) puede verse un poco más lento.
