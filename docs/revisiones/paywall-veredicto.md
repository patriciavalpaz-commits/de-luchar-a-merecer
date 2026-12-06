# VEREDICTO revisor-visual — paywall
Fecha: 2026-12-04 22:10
Screenshot: docs/revisiones/paywall-375.png
Usabilidad: 36/40
Craft: 17/20
Copy (si vende): 18/20
Fidelidad (si hubo referencia): FIEL
Veredicto: LISTA
Top defectos: 1) FICHA-AVATAR.md sigue en BORRADOR (4 de 10 frases VoC; la ficha dice en su línea 3-4 "en BORRADOR no se deriva copy final"), así que el copy pasa la rúbrica pero sigue siendo provisional hasta que la ficha se complete y se apruebe; 2) "$0" o "sin pagar" se dice 3 veces en una misma vista ("Hoy: empiezas sin pagar", "Pagas $0 durante la prueba", "Hoy $0" en la barra); 3) la tarjeta anual elegida, en ciruela, sigue pesando más que el titular al entrecerrar los ojos (es el contrato aprobado, así que se mitiga sin cambiar el color); 4) "Sin dejarte para después" quedó como subtexto gris de 13px, la posición más débil de la pantalla para la escena de dolor obligatoria; 5) el precio héroe de cada tarjeta dice "$3.25" o "$7.99" sin "US", mientras el detalle dice "US$", y la insignia usa text-xs (12px), que está fuera de la escala 13/16/24/28.
Pasadas anteriores: 29/40·13/20·13/20 → 32/40·16/20·15/20 → 34/40·16/20·17/20 → 35/40·17/20·16/20

---

## Detalle

VEREDICTO: LISTA
USABILIDAD: 36/40  (detalle: h1:4 h2:4 h3:4 h4:4 h5:4 h6:4 h7:3 h8:3 h9:3 h10:3)
CRAFT:      17/20  (detalle: jerarquía:3 profundidad:4 identidad:3 movimiento:4 encaje:3)
COPY:       18/20  (detalle: idea:3 especificidad:4 emoción:3 oferta:4 acción:4)
FIDELIDAD:  FIEL (0 de 6 fallos)

### Qué se corrigió respecto a la pasada anterior
- La moneda ya se ve al decidir: "US$39 al año", "US$7.99 cada mes" y "Primer cobro: US$39 / US$7.99" (Paywall.tsx:24-32, 197). Corregido, y h5 y la claridad de la oferta suben.
- La escena "dejarte para después" ya está en la línea de tiempo (Paywall.tsx:184). Corregido, aunque en posición débil (defecto 4).
- La X va a /app/bienvenida y "Ahora no" va a "/" (Paywall.tsx:127, 66). Corregido; h3 sube a 4.
- La insignia "Ahorras 59%" quedó dentro de la tarjeta, junto a "Anual" (Paywall.tsx:236-245), y ya no cuelga al elegir Mensual. Corregido.
- Sin corregir: la ficha de avatar sigue en BORRADOR, y la masa ciruela de la tarjeta elegida (contrato).

### Gate de carga cognitiva
Pasan los 8 puntos: 3 beneficios, 3 hitos, 2 planes, 1 CTA y 0 campos.

### CTA héroe vivo
Cumple los 4 puntos: ámbar oscuro con texto crema (≥3:1), :active en .btn-3d, habilitado por defecto con estado "Abriendo Hotmart…" y aria-busy, y unos 56px de alto a ancho completo.

### Movimiento (código)
Stagger de 70ms · conteo del precio en PrecioAnimado (600ms) · la línea de tiempo se dibuja con scaleY · tap con :active y vibración · crossfade de 150ms del "Primer cobro" · spring en la insignia · useReducedMotion en todo. No aplica celebración (no hay hito).

### Nota fuera de rúbrica
El footer "Precios en USD · Pago procesado por Hotmart" (línea 259) queda detrás de la barra fija en la captura de página completa (paywall-completo-375.png). Con scroll real se ve gracias a pb-40, así que no se penaliza.

TOP DEFECTOS:
1. [Copy completo / FICHA-AVATAR.md] la ficha sigue en BORRADOR y el copy se trazó a un borrador → completa las 10 frases VoC con los comentarios del plan de 7 días de Facebook, aprueba la ficha y ajusta el titular y los beneficios si cambia el vocabulario.
2. [Línea de tiempo hito 1 + barra fija] "$0 / sin pagar" se dice 3 veces → cambia el subtexto del hito 1 por la escena o el beneficio ("Abres tu primera carta hoy") y deja "Hoy $0" solo en la barra.
3. [Tarjeta anual elegida] la ciruela compite con el titular → sube el h1 a 32px o baja el relleno elegido un 10-15% de luminosidad dentro de la misma familia ciruela del contrato.
4. [Hito 2 "7 días solo para ti"] la escena de dolor obligatoria está en un subtexto gris → súbela al título del hito ("7 días sin dejarte para después") y usa el subtexto para lo que recibe.
5. [Precio héroe + insignia] "$3.25" sin "US" y la insignia en 12px → usa "US$" en el precio grande (o un "US" pequeño delante) y pasa la insignia a 13px.
