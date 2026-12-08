# VEREDICTO revisor-visual — Mi Medidor de Merecer · Presentación (3 tarjetas) · RONDA 3
Fecha: 2026-12-08 19:00
Screenshot: docs/revisiones/medidor-presentacion-2-375.png
Usabilidad: 36/40
Craft: 17/20
Copy (si vende): N-A
Fidelidad (si hubo referencia): FIEL
Veredicto: LISTA
Top defectos: 1) Tarjeta 2: el núcleo del medallón sigue apenas por debajo del brillo del aro (el screen al 40% calienta, pero no domina) 2) Presentacion.tsx, línea 23: el comentario dice 70ms y el CSS ya usa 50ms 3) Tarjeta 1: el celular tapa la mano y la cadera de Lía, un recorte un poco brusco

Screenshots puntuados (capturas tomadas 6s después de cada cambio de tarjeta): docs/revisiones/medidor-presentacion-1-375.png · docs/revisiones/medidor-presentacion-2-375.png · docs/revisiones/medidor-presentacion-3-375.png
Referencias: docs/revisiones/ref-presentacion-amanecer.jpg (tarjeta 1) · docs/revisiones/ref-presentacion-noche.jpg (tarjeta 2)
Código: components/medidor/Presentacion.tsx · components/app/app.css (.entra)

Detalle usabilidad: h1:4 h2:4 h3:4 h4:3 h5:3 h6:4 h7:4 h8:3 h9:3 h10:4
Detalle craft: jerarquía:3 profundidad:3 identidad:4 movimiento:4 encaje:3
Gate de carga cognitiva: 8/8 pasan.
CTA héroe vivo: 4/4 (contraste ámbar vs noche ≥3:1, :active propio, nunca disabled, ≥48px de alto y ancho estable gracias al "Atrás" invisible).

Verificado en código (ronda 3):
- Tarjeta 2: el orden de entrada es título 0, medallón 1, separador 2, subtítulo 3 y cierre 4, sin índices repetidos. OK.
- Tarjeta 3: el eyebrow tiene .entra con orden(1), el título orden(2) y los pasos 3-5. OK.
- Stagger: .entra a 50ms por índice. La última entrada termina a los 4×50+450 = 650ms en la tarjeta 2 y a los 5×50+450 = 700ms en la tarjeta 3. Hay versión con reduced-motion.
- Medallón: degradado radial ámbar con mix-blend-screen al 40% sobre la foto, y halo exterior ámbar 75% → lila 40%. OK.
- Ronda 1 sigue cerrada: trampa de foco con retorno, priority en las 3 imágenes, tercios táctiles, swipe, flechas y Esc.

Fidelidad:
- Tarjeta 1 frente a ref-amanecer: 6/6.
- Tarjeta 2 frente a ref-noche: 6/6, con las adaptaciones permitidas (medidor encendido con Lía en lugar de la galaxia entre manos; copy propio). Coinciden el modo oscuro, el hue lila, la serif display con cierre en cursiva bold, los radios, la densidad y la lógica de luz que irradia desde el centro.
- 0 fallos → FIEL.

Arreglos opcionales (no bloquean):
1. [Tarjeta 2, overlay del medallón] Subir el screen de opacity-40 a opacity-50/55 y cerrar el radial al 55% para que el centro sea el punto más brillante, como el núcleo de la galaxia.
2. [Presentacion.tsx:23] El comentario dice "70ms" → cambiarlo a "50ms" para que coincida con app.css.
3. [Tarjeta 1, celular] Cubre la mano de Lía → bajarlo a bottom-2 y moverlo a right-2, o reducir su ancho a 8rem.
