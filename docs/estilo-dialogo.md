# estilo de diálogo

Elige cómo se ven los diálogos del bloque **decir**:
* **caja**: chica, mediana, grande o pantalla completa.
* **letra**: normal o grande.
* **posición**: abajo, arriba o centro.

Se pone una vez (por ejemplo en "al iniciar") y vale para todos los diálogos que vengan después. También se puede cambiar en medio de una escena.

**Recomendado** para la pantalla normal de Arcade (160x120): caja **mediana**, letra **normal**, **abajo**. La letra grande se lee mejor con la caja grande o la pantalla completa. El nombre del personaje usa el mismo tamaño de letra.

Para elegir el tamaño y el lugar exactos de la caja, usá **caja de diálogo a medida**.

## Ejemplo

```blocks
historia.estiloDeDialogo(historia.TamanoCaja.Mediana, historia.TamanoLetra.Normal, historia.Posicion.Abajo)
```

## Para tener en cuenta

* No hay letra chica porque la fuente chica de Arcade no tiene acentos ni ñ.
