# botones durante las escenas

Elige qué botón **pasa el texto** y qué botón **saltea la escena**. Viene elegido **A** para pasar el texto y **B** para saltear.

* **Pasar el texto**: si el texto se está escribiendo, muestra la página completa; si ya está completa, pasa a la siguiente.
* **Saltear la escena**: igual que "saltear escena actual".

Elegí **ninguno** para desactivar alguno de los dos (por ejemplo, para que una escena importante no se pueda saltear).

Estos botones **solo funcionan durante las escenas**. Cuando no hay ninguna escena, los botones hacen lo que diga el juego.

## Ejemplo

```blocks
historia.botonesDeEscena(historia.Boton.A, historia.Boton.Ninguno)
```
