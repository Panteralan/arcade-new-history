# guiones (avanzado)

Un **guion** es un texto que se arma **línea por línea**, y cada línea puede tener su propia velocidad. También se pueden separar páginas y elegir colores.

1. **crear guion vacío** crea el guion (queda guardado en una variable).
2. **agregar línea** le suma una línea, con su velocidad.
3. **empezar página nueva** hace que las próximas líneas vayan en otra página.
4. **colores** y **pausa al final de cada página** cambian cómo se ve.
5. **escribir guion** o **dice guion** lo muestran.

## Ejemplo

```blocks
let guion = historia.crearGuion()
historia.guionAgregarLinea(guion, "Hola...", historia.Velocidad.MuyLenta)
historia.guionAgregarLinea(guion, "¡SORPRESA!", historia.Velocidad.MuyRapida)
historia.guionPaginaNueva(guion)
historia.guionAgregarLinea(guion, "Fin.", historia.Velocidad.Normal)
historia.iniciarEscena("guion", function () {
    historia.escribirGuion(guion, 80, 60)
})
```

## Para tener en cuenta

* Para la mayoría de los juegos alcanza con "decir". Los guiones son para efectos especiales.
