# Manada de mar

Juego de supervivencia y piratas, en maqueta isométrica. Te culpan de matar al gobernador: escapa, sobrevive y encuentra a los tuyos.

**Instalar en Android:** descarga [ManadaDeMar.apk](https://raw.githubusercontent.com/Nicolas-a11y-maker/manada-de-mar/main/ManadaDeMar.apk) y ábrelo. Después el juego se actualiza desde su propio menú, sin perder la partida. Este repositorio debe seguir siendo público para que eso funcione.

## Qué hay aquí

| Archivo | Qué es |
|---|---|
| `juego/mundo.js` | El puerto (un dibujo hecho con letras), las islas, las rocas, el mar y la luz |
| `juego/graficos.js` | Los 4 niveles de gráficos: sombras, reflejos, luces de ventana, brillos |
| `juego/juego.js` | Reglas, historia, tripulación, guardias, el Cazador y controles |
| `juego/actos.js` | Actos 2 y 3: personajes, pedazos del mapa, tormenta, batalla y finales |
| `juego/sonidos.js` | Todo el sonido, hecho con código: pasos, remos, voces, ambiente, efectos y música |
| `juego/bolsa.js` | Bolsa (inventario) y pantalla de juego que se acomoda |
| `juego/escenas.js` | Escenas de cine: cámara baja, actores y planos. La del comienzo es el piloto |
| `juego/menu.js` | Menú de entrada, pausa, ajustes y actualizaciones |
| `juego/piezas.js` | Las piezas de la maqueta: personas, barcos, casas, palmeras |
| `juego/figuras.js` | Los personajes: cada prenda se esculpe como una sola piel continua |
| `juego/formas.js` | Esas figuras ya calculadas. Si cambias una forma: `node herramientas/hornear.js` |
| `android/` | La app que muestra el juego y baja las versiones nuevas |
| `juego/relevo.js` | La capucha heredada, el rescate y el diario |
| `juego/actos456.js` | Actos 4, 5 y 6 |
| `juego/actos78.js` | Actos 7 y 8, y el final |
| `herramientas/prueba-sonido.js` | Comprueba que cada sonido se oye, no satura y no se repite igual |
| `herramientas/prueba.js` | Juega el acto entero y avisa si algo quedó imposible |
| `herramientas/prueba-escena.js` | La escena termina, se puede saltar y no toca la partida |
| `herramientas/choques.js` | Calcula con qué se choca. Correr si cambia algo del mundo; con `revisa` lo comprueba |
| `herramientas/publicar.sh` | Prepara una versión nueva |
| `herramientas/prueba-actualizar.sh` | Comprueba la descarga de actualizaciones con cortes, bloqueos y copias viejas |
| `herramientas/prueba-tierra.js` | Quien baja a hablar se queda de pie, y los globos de texto no se enciman |
| `herramientas/prueba-manada.js` | El rescate y sus salidas, el campamento, y lo que pesan las barras |
| `herramientas/prueba-mejoras.js` | El taller, los niveles de la Manada, el volcán, la investigación, las reliquias, la carga fina y que los nombres coincidan |
| `herramientas/prueba-vinculos.js` | Los encargos, las parejas al remo, Copo, la fama por puerto, el abordaje, la bodega, la cueva, los siete finales y la economía |
| `herramientas/prueba-urraca.js` | Los cinco tramos de la Urraca con todas sus respuestas, para qué sirve cada cosa que se junta y que por la playa sembrada se camina |
| `herramientas/prueba-levante.js` | El mapa grande: todo lo nuevo se alcanza a pie, lo lejano se suelta y vuelve igual, el mapa viejo se conserva y ninguna función pisa a otra |
| `herramientas/prueba-viento.js` | El viento sopla de los ocho rumbos, empuja barco y capa, hay huellas en todas las islas y el agua no pasa la borda de ningún barco |
| `herramientas/prueba-base.js` | La plantilla base: el material funciona en los cuatro niveles, los muros guardan sombra en sus rincones y ninguna hoja acaba en punta |
| `herramientas/prueba-navegar.js` | Navegar con la tortuga, las barras, los barcos vecinos y los barriles; coger madera y cocos; pescar en tres tiempos; y el rebote al caer y al frenar |
| `herramientas/prueba-cuidados.js` | Los males de la Manada, repartir, la comida que se pasa, el viento y la arena |
| `herramientas/prueba-19.js` | Botones con dos dedos, casas, puesto, sucesos del mar, sigilo y retos de la 1.9 |
| `herramientas/icono.js` | Dibuja el ícono con la goleta del juego |
| `herramientas/prueba-girar.js` | Gira la pantalla en cada momento del juego |

## Sacar una versión

1. Sube `code` y `name` en `juego/version.js`.
2. `node herramientas/prueba.js`, y `ACTO=2 FIN=1 node herramientas/prueba.js` para los actos 2 y 3 (`FIN` de 1 a 3). `ACTO=4` prueba los actos 4 a 6 (`JEFE=nilo` con la capucha heredada) y `ACTO=4 RELEVO=1` prueba caer, rescatar y despedirse. `ACTO=7` prueba los actos 7 y 8 (`MALO=1` pierde a propósito en cada parte). `node herramientas/prueba-sonido.js` prueba el sonido y `node herramientas/prueba-ritmo.js` el ajuste automático de resolución. `node herramientas/prueba-hud.js` prueba remos, bolsa y botones, y `node herramientas/prueba-loca.js` juega al azar en cada capítulo buscando temblores y sitios sin salida (`SEMILLA=2` cambia la suerte)
3. `bash herramientas/publicar.sh "Qué hay de nuevo"` y sube los cambios a `main`.

El APK necesita `aapt apksigner zipalign android-sdk-platform-23 dalvik-exchange` y la llave en `android/clave/` (`manada.keystore` y `clave.txt`). La llave no está aquí a propósito. Sin ella se pueden seguir sacando actualizaciones del juego; solo hace falta para cambiar la app misma.

## Versiones

- 0.1 · Acto 1, La huida.
- 0.3 · Acto 2, Buscar, y acto 3, La verdad: cuatro lugares nuevos, comercio, goleta, batalla y tres finales.
- 0.5 · Actos 4, 5 y 6, capucha heredada, rescate, diario y 4 niveles de gráficos. Los barcos ya no atraviesan islas.
- 0.7 · El juego va más fluido con la misma imagen.
- 0.8 · Remos nuevos con salpicaduras, barco sin temblores, bolsa y botones fijos que se acomodan.
- 0.6 · Actos 7 y 8, y el final de la historia. Sonido nuevo para todo, música que cambia según el lugar y tres dificultades.
- 0.4 · Menú de entrada animado, ajustes, pausa nueva, y se juega en vertical o en horizontal.
- 0.9 · Escena de cine al comenzar, personajes que mueven la boca y parpadean, y la historia sin letreros de actos.
- 1.0 · Todo rehecho sin formas de bolas y cajas: personajes modelados, casas con tejas, palmeras con hojas y luz del faro suave.
- 1.4 · Cada cosa choca con su forma real, tres distancias de cámara, Saltar en todas partes, capa de tela y nadie se mete dentro de otro al hablar.
- 1.5 · Un pueblo grande para empezar, islas más separadas, solo se carga lo que está cerca, luces de noche suaves, quien se une camina hasta el barco, manos y pasos con vida y cámara que nunca queda tapada.
- 1.6 · Mar nuevo con olas y espuma, timón y vela, mapa que se destapa al explorar, casas rediseñadas a las que puedes entrar, tres iglesias, guardias con antorcha y voz, y gente que camina, trabaja, se sienta y come.
- 1.7 · Ya puedes nadar, saltar y agacharte. La vela y los remos pasan al lado del otro pulgar. Guardias con lanza, antorcha derecha y más posturas. Vecinos que abren la puerta, salen, hablan y avisan si ven la capucha roja: seis alertas, y a la sexta te atrapan.
- 1.13 · El taller de Fermín: siete partes del barco con tres niveles y piezas raras, más mascarón, pintura y campana. Tu Manada crece y cada quien escoge un camino. En el volcán se cierran rutas, prometes a quién sacar primero y puedes dejar gente atrás. En Isla Callada se investiga quién avisó. Ocho reliquias, sal, especias, dos platos nuevos y una carga fina que todos buscan. La vela y el faro ya no piden acarrear tanto.
- 1.14 · Cada quien de tu Manada te pide algo suyo, con su propio cierre. Se nota quién rema bien junto a quién y quién choca. Copo gruñe hacia el peligro. En cada puerto hablan por separado de tu capucha, tu barco y tu gente. Un abordaje, una bodega que se inunda y una cueva de contrabandistas. Los siete finales recuerdan a Salcedo, el Refugio y la Manada. La última batalla vuelve a costar, y en Ajustes puedes ver cómo va tu aventura.
- 1.15 · El mapa casi se triplica: tres puertos nuevos (Puerto Coral, Villa Molinos y Las Pasarelas), ocho islas con nombre y ocho islotes. Cada puerto paga mejor lo que le falta. Viento suave en ropa, pelo, palmeras, árboles, toldos y ropa tendida, y el pasto se abre al pasar. Todo sigue cargando por zonas: lo que queda lejos (casas, rocas, gente y cosas) se suelta y se congela
- 1.16 · Física en todo: el viento sopla de todos lados y mueve banderas, velas, capa, capucha, ropa, palmeras y pasto hacia donde va; la capa sube al caer y la ropa se arruga al agacharse. Huellas y polvo en arena, nieve y ceniza. Maleza, flores y pinos en las islas. Con vela y viento fuerte el barco se va hacia donde sopla. Los barcos se apoyan en la ola y el mar ya no los atraviesa
- 1.17 · Pinos esculpidos, de ramas blandas y redondas, con nieve en los lomos. Palmeras nuevas: la copa nace en la punta del tronco y las hojas se mecen más. La ropa se separa del cuerpo: capucha con borde y hueco, capa de una sola tela con pliegues que ondea hasta la punta, abrigos con vuelo y puños anchos. Materiales nuevos sin grano ni relieve de cartón: nieve blanda con sombra azul y destellos, tela como paño, hojas y pasto suaves, y una luz que envuelve las formas. Plantilla base (juego/base.js) con sombras en las esquinas, tela de hilos y hojas recortadas, ya en personajes, árboles y casas. Prueba de viento en Costa Ballena: remolinos, nieve que cae de los pinos y faldones firmes. Se quitan unas púas que el viento sacaba en brazos y gorros
- 1.19.1 · Arreglos: la cámara ya no se mete en una casa en la escena de las dos capuchas, y ninguna mata flota sobre el agua.
- 1.19 · Playas con vida: palmeras, uva de mar, rastrera con flor y hierba de duna, con claros de arena, en todas las islas templadas y en el pueblo. Remolinos chiquitos en todas las playas. Una rival: la Urraca, que siempre llega antes. Su historia va en cinco tramos cortos repartidos por la campaña, en sitios que ya conocías, con un giro a la mitad y consecuencias. Juntar tiene meta: cada cosa dice para qué te sirve, y en la bolsa escoges la mejora que buscas.
- 1.18 · Tres faenas nuevas: coger madera con peso, coger el coco que cae y pescar en tres tiempos (lanzar, esperar y tirar) con el pez en la mano. Barras de estado siempre al día y con contraste, sin el recuadro vacío junto a la vela. La estela se deshace suave, la tortuga ya no atraviesa el barco y tiene una seña cuando sale de cuadro, los barriles se recogen al tocar el casco, los barcos hundidos se ven hundidos y los aliados guardan distancia. A prueba en Costa Ballena y navegando: rebote al caer y al frenar, giros con peso y cada quien a su ritmo.
- 1.12 · Tu Manada también la pasa mal: hambre, fiebre, sueño o enojo, uno por uno, y se atiende desde la bolsa. Cuando no alcanza la comida, tú repartes y lo recuerdan. La comida fresca se pasa: se ahúma o sirve de carnada. Un solo viento mueve velas, telas, humo y sonido. La arena ya no daña el barco. Pañuelos y arrugas en la ropa.
- 1.11 · El comienzo ahora es un rescate: Candelario el farolero está en una jaula y hay varias maneras de sacarlo, o de irse sin él. De noche se acampa con la Manada, con fuego o a oscuras. El hambre, la sed y el barco roto se notan al navegar. Contorno fino, telas con costuras, bruma y botones más discretos.
- 1.10.1 · «Nueva partida» siempre empieza en el puerto: con una partida avanzada saltaba al acto 2. Ícono nuevo de la app: la goleta bajo la luna.
- 1.10 · Sobrevivir importa: hambre y sed más rápidas, islas que dan menos, tope de 8 de comida y agua al recoger, avisos de sed y hambre, y borrascas con rayos en el mar. Más monedas por la historia y por barcos hundidos. Conversaciones más cortas.
- 1.9.1 · Tu Manada habla de pie y sin deslizarse, los globos de texto ya no se enciman, el letrero de decisión no tapa el nombre y la niebla no borra las caras.
- 1.9 · Ícono nuevo. Botones que responden con dos dedos. Notas, cocina, tejados y contrabando en las casas; el puesto de Pepito; sucesos y charla en el mar; señales de sigilo; volcán contrarreloj, ventiscas y hojas por ordenar.
- 1.8 · Los barcos ya no se atraviesan: chocan, rebotan y se empujan. El mercante rodea las islas, con carga y más gente. Luces de noche cálidas, sin quemarse de blanco.
- 1.3 · Islas completas con arena, pasto y palmeras, cielo vivo, manos en los remos, textos sin franjas negras, voz nueva, música equilibrada y Súper alto más ligero.
- 1.2 · App nueva: la pantalla gira sola y las actualizaciones reintentan si algo falla. Esta se instala con el APK.
- 1.1 · Una voz cuenta la historia, música en cada escena, 40 escenas de cine, decisiones que cambian el juego y siete finales. Todo con formas más naturales.

## Créditos

La voz que cuenta la historia se grabó con Supertonic 3, de Supertone (licencia MIT).

## Plantilla base del aspecto

Vive en `juego/base.js`. Todo lo nuevo nace con ella; lo viejo se pasa cuando toque revisarlo.

1. **Sombras en las esquinas**: donde dos cosas se tocan, oscurece suave (`BASE.tela` en el cuerpo, `rincones()` en lo construido).
2. **Tela de hilos**: trama de cerca, paño liso de lejos (`BASE.tela`). Sin grano ni relieve de cartón.
3. **Hojas recortadas**: siempre con `recorte()`, muescas y punta redonda.

| Qué | Plantilla |
|---|---|
| Personajes, árboles, pinos, matas y casas | Lista en la 1.17 |
| Palmeras | Hoja nueva en la 1.17; falta pasarla a `recorte()` |
| Barcos y velas | Falta |
| Puestos, toldos, banderas y ropa tendida | Falta |
| Cajas, barriles, muelles y faroles | Falta |
| Interiores de las casas | Falta |
| Animales | Falta |
| Rocas, volcán e iglús | Falta |

## Viento

Un solo viento (`aire`, en `travesia.js`) para todo: brisa, fuerte y temporal son su fuerza, de .12 a 1.3.

| Qué | Dónde |
|---|---|
| Pasto, flores, palmeras y pinos se inclinan hacia donde sopla | Todo el juego |
| La vela se llena y el barco deriva; se corrige con el timón | Todo el juego |
| El suelo suelta polvo de arena, nieve o ceniza | Todo el juego |
| Remolinos chiquitos de arena, nieve o ceniza | Todas las playas |
| Los pinos dejan caer nieve | En prueba: Costa Ballena |
| Faldón firme; solo se mueven capa, capucha, pañuelo y pelo | En prueba: Costa Ballena |

Lo que está en prueba pasa a regla base cuando se apruebe (`enPrueba`, en `fisica.js`).

## Movimiento

`juego/faenas.js` lleva las manos a la cosa (`manoA`), no al revés: cada faena es un recorrido del objeto más una postura firme en `andar()`. La ropa no se mueve por su cuenta; solo pañuelos y puntas.

El rebote al caer y al frenar, el giro con peso y el ritmo propio de cada quien están a prueba: solo en Costa Ballena y navegando. Para llevarlos a todo el juego, `suelto()` en `piezas.js` devuelve siempre verdadero.

## La playa

`orillar()` en `fisica.js` recorre la orilla de cualquier isla y siembra corros (`corro()`), con claros entre uno y otro. Las matas se atraviesan; el tronco de las palmeras no. Si cambias dónde caen, corre `node herramientas/choques.js`.

## La Urraca

`juego/urraca.js`. Cada tramo espera a que avances o a que pase un día, y nunca interrumpe un encargo ni una batalla.

| Tramo | Dónde | Qué deja |
|---|---|---|
| Humo en Cayo Palmera | Desde el acto 2 | Alguien cuenta tus días |
| El islote del cofre | Antes de Bahía Tortuga | Comer juntos da una pieza rara; exigir da monedas, y se habla más de tu barco |
| El faro apagado | Punta Faro, acto 4 | El recibo de quien te vendió: se quema o se guarda |
| La barca que se hunde | Cerca de Isla Brasa | El giro: había dos capuchas rojas. Perdonar, exigir la verdad o echarla |
| La plaza | El puerto, acto 8 | Tu nombre limpio, o una barca vacía. Si quedaron en paz, antes avisó en Punta Faro |

## Para qué sirve cada cosa que se junta

Regla: nada nuevo entra al juego si no llena una casilla de esta tabla.

| Cosa | Mejora del barco | Receta o cuidado | Historia o desbloqueo |
|---|---|---|---|
| Madera | Vela, goleta y todos los niveles del taller; reparar | Guiso, Festín, ahumar, fogata | Encargos, tapar la barca de la Urraca |
| Fruta y pescado | | Comer, cocinar, carnada, repartir | Comer con la Urraca |
| Agua de coco | | Beber, cocinar, fiebre | |
| Monedas y cofres | Todos los niveles del taller, rincones | Comprar comida, agua y especias | Tratos y sobornos |
| Sal y especias | | Conservar comida, Té callado, Adobo | |
| Piezas raras | Nivel 3 de cada parte | | Las dan sitios y personas con historia |
| Reliquias | | | Secretos de cada isla |
