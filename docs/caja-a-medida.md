# caja de diálogo a medida

Elige **a mano** el tamaño y el lugar de la caja de los diálogos del bloque **decir**:
* **ancho** y **alto**: el tamaño de la caja, en píxeles;
* **izquierda** y **arriba**: dónde está la esquina de arriba a la izquierda de la caja (la x y la y).

La caja **nunca se sale de la pantalla**: si los números son muy grandes, se ajusta sola. La **letra** sigue siendo la elegida en "estilo de diálogo".

Si el nombre del personaje no entra arriba de la caja (por ejemplo, una caja pegada al borde de arriba), aparece **debajo**.

Para volver a los tamaños predefinidos (chica, mediana, grande), usá otra vez **estilo de diálogo**.

**Medidas de ejemplo:**

| Pantalla | Caja abajo, a lo ancho | Caja chica arriba a la izquierda |
|---|---|---|
| 160x120 | ancho 150, alto 44, izquierda 5, arriba 72 | ancho 100, alto 34, izquierda 2, arriba 2 |
| 320x240 | ancho 310, alto 80, izquierda 5, arriba 155 | ancho 200, alto 60, izquierda 4, arriba 4 |

## Ejemplo

```blocks
historia.cajaDeDialogoAMedida(150, 44, 5, 72)
historia.iniciarEscena("charla", function () {
    historia.decir("Esta caja tiene las medidas que elegí.", "Ana")
})
```

## Para tener en cuenta

* Se puede cambiar en medio de una escena: cada "decir" usa las medidas elegidas en ese momento.
