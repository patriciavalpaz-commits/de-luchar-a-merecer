# VEREDICTO revisor-visual — landing (sección Bono 3 · Mi Medidor de Merecer) — ronda 4
Fecha: 2026-12-07 19:00
Screenshot: docs/revisiones/landing-bono-medidor-375.png
Usabilidad: 36/40
Craft: 16/20
Copy (si vende): 17/20
Fidelidad (si hubo referencia): N-A
Veredicto: LISTA
Top defectos: 1) [mockup del celular, Landing.tsx:687-696] La imagen sigue estática por dentro: el anillo "3/5" no se dibuja, solo hay fundido y flotado; el eje de movimiento se queda en 3 → superponer un SVG del anillo que se dibuje al entrar en vista (pathLength 0→0.6, 600ms, con useReducedMotion). 2) [botón de la caja de precio vs barra fija, Landing.tsx:624 / BarraFija] Ya no conviven en pantalla (verificado: data-oculta-barra + IntersectionObserver en Movimiento.tsx:81-94, aria-hidden y tabIndex=-1 cuando se oculta), pero la misma compra sigue con dos textos a lo largo del scroll ("Quiero mi cuaderno hoy" / "Quiero soltar la carga · $12"); se acepta porque el primero es de la referencia de la dueña → si la dueña lo permite, unificar la barra a "Quiero mi cuaderno hoy · $12". 3) [titular del súper bono de Ruth, justo debajo, Landing.tsx:718] Emoji "🕊" en una superficie de conversión; queda fuera de esta sección y es de la referencia aprobada → si la dueña acepta, cambiarlo por un ícono Lucide (Bird) en un chip. Arreglos de la ronda 3 verificados en el screenshot y el código: un solo botón de compra a la vista con la caja de precio en pantalla (h4 sube a 4); la línea "Incluida en tus $12, sin costo extra" ahora va en semibold con $12 en dorado, y la nota de entrega en gris debajo (oferta sube a 4). Nota: FICHA-AVATAR.md sigue en BORRADOR; el copy se traza a "sin culpa" y a "actos pequeños y concretos".
