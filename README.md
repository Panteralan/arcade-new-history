# arcade-history: escenas y diálogos en español para MakeCode Arcade

Extensión para contar historias en MakeCode Arcade: escenas (cinemáticas), diálogos con nombre y retrato, opciones para el jugador, movimientos y pantallas. Todos los bloques están en español y cada uno tiene su página de ayuda (clic derecho sobre el bloque → **Ayuda**).

Pensada para estudiantes que empiezan a programar con bloques.

## Usar como extensión

1. Abrí [https://arcade.makecode.com/](https://arcade.makecode.com/) y creá un **Nuevo proyecto**.
2. En el menú del engranaje, elegí **Extensiones**.
3. Pegá la URL de este repositorio y elegí la extensión. Aparece la categoría **Historia**.

## Cómo funcionan las escenas

```blocks
historia.iniciarEscena("intro", function () {
    historia.decir("Hace mucho tiempo, en un reino lejano...")
    historia.decir("¡Hola! Soy Ana.", "Ana")
})
historia.iniciarEscena("tutorial", function () {
    historia.decir("Usá las flechas para moverte.")
})
game.splash("¡Empieza el juego!")
```

* Lo que está dentro de **iniciar escena** se ejecuta **en orden**, y lo que está **debajo** espera a que la escena termine.
* Durante una escena **el jugador no se puede mover** y los botones del juego no funcionan.
* Durante una escena, **A pasa el texto** y **B saltea la escena**, con un efecto de transición (fundido, cortina, barrido, círculo, persianas o pixelado). Cuando las escenas terminan, los botones vuelven a hacer lo que diga el juego.
* Al saltear una escena, sus diálogos, opciones, esperas y movimientos se omiten, pero los demás bloques (crear sprites, cambiar el mapa) se ejecutan igual. Así el juego queda como si la escena hubiera terminado.
* Dentro de las escenas usá **esperar** de Historia en vez de **pausa**: si la escena se saltea, no queda esperando.

## Bloques

### Escenas
| Bloque | Qué hace |
|---|---|
| iniciar escena *nombre* | Empieza una escena. Lo de abajo espera a que termine. |
| saltear escena actual | Saltea la escena que se está mostrando. |
| saltear escenas *nombres* (+) | Saltea las escenas con esos nombres, ahora o cuando empiecen. |
| saltear todas las escenas | Saltea la actual y las que estén una debajo de la otra a continuación. |
| al saltear una escena usar *fundido / cortina / barrido / círculo / persianas / pixelado / sin efecto* | Cómo se ve el salto (7 efectos). |
| durante las escenas: botón *A* pasa el texto y botón *B* saltea la escena | Cambiar o desactivar los botones. |
| esperar *ms* | Esperar dentro de una escena (no espera si se saltea). |
| hay una escena en curso | Verdadero mientras hay una escena. |

### Diálogos
| Bloque | Qué hace |
|---|---|
| decir *texto* (+ nombre y retrato) | Diálogo en un cuadro, con el nombre y la cara del personaje. |
| estilo de diálogo: caja *chica / mediana / grande / pantalla completa*, letra *normal / grande*, posición *abajo / arriba / centro* | Cómo se ven los diálogos. Recomendado para 160x120: mediana, normal, abajo. |
| caja de diálogo a medida: ancho, alto, izquierda, arriba | Tamaño y lugar exactos de la caja (nunca se sale de la pantalla). |
| colores de diálogo: texto, fondo | Colores de los textos. |
| *sprite* dice *texto* | Globo de texto sobre un sprite. |
| escribir *texto* en x y | Texto en un lugar de la pantalla. |
| borrar textos de la pantalla | Borra los textos de Historia. |

### Opciones
| Bloque | Qué hace |
|---|---|
| mostrar opciones (+ hasta 5) | El jugador elige con las flechas y A. |
| última respuesta es *texto* | Verdadero si eligió esa opción. |
| última respuesta | El texto de la opción elegida. |
| menú de opciones abierto | Verdadero mientras el menú está en pantalla. |

### Movimiento
| Bloque | Qué hace |
|---|---|
| mover *sprite* a x y con velocidad | Lo mueve en línea recta y espera a que llegue. |
| mover *sprite* a la baldosa columna fila con velocidad | Lo mismo, hasta una baldosa del mapa. |
| detener movimiento de *sprite* | Detiene el movimiento. |

### Pantallas
| Bloque | Qué hace |
|---|---|
| abrir pantalla nueva | Guarda el juego y abre una pantalla vacía (títulos, menús, créditos). |
| volver a la pantalla anterior | Vuelve al juego como estaba. |
| vaciar pantalla nueva | Deja vacía otra vez la pantalla nueva. |

### Ajustes y avanzado
| Bloque | Qué hace |
|---|---|
| velocidad del texto | De muy lenta a muy rápida. |
| pausa entre páginas | Cuánto queda cada página en pantalla. |
| sonido del texto | Activar o desactivar el sonido de las letras. |
| guiones (crear, agregar línea, página nueva, colores, pausa, escribir, dice) | Textos armados línea por línea, con velocidades distintas. |

## Para tener en cuenta

* No hay letra chica porque la fuente chica de Arcade no tiene acentos ni ñ.
* Esta extensión reemplaza a la oficial **arcade-story**. Pueden estar las dos en el mismo proyecto, pero conviene usar una sola.

## Créditos y licencia

Basada en [arcade-storytelling](https://github.com/microsoft/arcade-storytelling) de Microsoft, publicada con licencia MIT. Los archivos `interno_*.ts` son el código original de esa extensión, adaptado. Los bloques en español, las escenas en orden, los botones, el fundido, el estilo de diálogo, el retrato y las ayudas son nuevos. Se distribuye con la misma licencia MIT (ver `LICENSE`).

## Editar esta extensión

`test.ts` tiene un juego de ejemplo con dos escenas y una pregunta. Corre en el simulador cuando editás la extensión, pero no se incluye en los proyectos que la usan.

#### Metadatos (usado para búsqueda y renderizado)

* for PXT/arcade
<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>
