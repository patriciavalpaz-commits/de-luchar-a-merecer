# VEREDICTO revisor-visual — Hoy (pantalla principal, Mi Refugio) · Ronda 4
Fecha: 2026-12-11 13:30
Screenshot: docs/revisiones/hoy-375.png
Usabilidad: 36/40
Craft: 17/20
Copy (si vende): N-A
Fidelidad (si hubo referencia): N-A
Veredicto: LISTA
Top defectos: 1) los dos enlaces secundarios con alineación distinta · 2) la píldora "Ayer" pegada al ícono · 3) sin ayuda del primer día para "Recuperarte" y "permiso" (h10) · 4) sin atajo de experto más allá de la sugerencia de ayer (h7) · 5) espacio vacío bajo "Tu permiso de hoy" con ánimo elegido

USABILIDAD: 36/40  (detalle: h1:4 h2:4 h3:4 h4:3 h5:4 h6:4 h7:3 h8:4 h9:3 h10:3)
CRAFT:      17/20  (detalle: jerarquía:4 profundidad:3 identidad:3 movimiento:4 encaje:3)

R3 → R4: se resolvieron los defectos 1 a 4 de R3. Lo verifiqué en las capturas y en Hoy.tsx:
- La sugerencia de ayer es una píldora "Ayer" absoluta dentro del chip: no usa outline y ya no se parece al anillo de foco.
- La línea de ayuda está corregida en sus dos variantes.
- GRACIAS habla en presente.
- El permiso va en su propia línea a 16px, con ENLACE.
- El defecto 5 (primer día) no se aplicó. La justificación (el onboarding presenta las 3 R y la capa del permiso explica qué es) es aceptable, pero h10 se queda en 3.

Cambios de puntaje:
- h1 sube a 4: el ánimo cambia en el acto lo que la pantalla propone hoy.
- h8 sube a 4: ya no hay voces que compitan; una sola acción primaria.
Gate de carga cognitiva: 0 fallas. CTA héroe vivo: cumple los 4 puntos. Ficha: paleta, fuentes y radios coinciden.
Gate doble: 36/40 y 17/20, aprobado justo en usabilidad. Los defectos siguientes son de pulido y no bloquean.

TOP DEFECTOS (pulido, no bloqueantes):
1. [Bloque CTA + ánimo, con ánimo elegido] Los dos enlaces secundarios usan el mismo ENLACE pero con alineación distinta: "Hoy basta: suelta en 60 segundos" va centrado (mx-auto) y "Tu permiso de hoy →" va pegado a la izquierda → alinear los dos igual: centrar el del permiso con mx-auto o pasar ambos a la izquierda.
2. [Chip "Tranquila", píldora "Ayer"] La píldora (-top-2, alto 16px) termina a unos 2px del ícono de sol: se ve apretada respecto a los demás chips → en el chip sugerido, pt-3 para que el ícono baje 4px, o la píldora a -top-2.5.
3. [Primer día, portada y ánimos] "Recuperarte" y "Tu permiso de hoy" no se explican en esta pantalla. Depende de que el onboarding se recuerde (h10 = 3) → solo el primer día, una línea de 13px bajo el rótulo de la portada ("Recuperarte: la 1.ª de tus 3 R").
4. [Hoy.tsx, ánimos] El único atajo de experto es la sugerencia de ayer (h7 = 3) → que tocar la píldora "Ayer" registre el ánimo y abra el permiso en un solo gesto.
5. [Con ánimo elegido, bajo "Tu permiso de hoy"] Quedan unos 70px vacíos antes de la nav (pb-32 más la altura de la nav) → bajar a pb-28 o usar ese espacio para la tarjeta "Se abre mañana" cuando ya hizo el paso.
