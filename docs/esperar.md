# esperar

Espera un tiempo (en milisegundos: 1000 ms = 1 segundo) **dentro de una escena**.

Es como el bloque "pausa", pero si la escena se saltea **no espera**. Por eso, dentro de las escenas conviene usar siempre este.

## Ejemplo

```blocks
historia.iniciarEscena("explosion", function () {
    historia.decir("¿Qué fue ese ruido?")
    historia.esperar(1000)
    historia.decir("¡Corran!")
})
```
