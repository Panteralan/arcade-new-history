# última respuesta

Devuelve el **texto** de la última opción que eligió el jugador con "mostrar opciones".

## Ejemplo

```blocks
historia.iniciarEscena("color", function () {
    historia.mostrarOpciones("Rojo", "Azul")
    historia.decir("Elegiste " + historia.ultimaRespuesta())
})
```
