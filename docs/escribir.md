# escribir

Escribe un texto en un **lugar de la pantalla** (x, y), letra por letra, y espera a que termine. El punto (x, y) es el **centro** del texto.

La pantalla mide 160 de ancho por 120 de alto: (80, 60) es el centro.

## Ejemplo

```blocks
historia.iniciarEscena("capitulo", function () {
    historia.escribir("Capítulo 1: El bosque", 80, 60)
})
```
