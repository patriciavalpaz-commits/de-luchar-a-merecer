# VEREDICTO revisor-visual — landing
Fecha: 2026-12-05 15:00
Screenshot: docs/revisiones/landing-375.png
Usabilidad: 31/40
Craft: 15/20
Copy (si vende): 14/20
Fidelidad (si hubo referencia): FIEL
Veredicto: NO LISTA
Top defectos: 1) copy sin prueba (0 testimonios, sin ancla de valor) → eje especificidad 2/4 · 2) "Conocer a Ana" saca a la compradora a un dominio externo "psicologacristiana" en plena oferta · 3) las tarjetas lavanda de beneficios parecen botones y no hacen nada · 4) "$12" sin moneda para un público LATAM · 5) faltan los hairlines degradé y la escala tiene >3 tamaños, así que craft queda a 1 punto del gate

## Re-revisión (2ª pasada, tras los arreglos)
Arreglos verificados en screenshot y en código:
- Contraste: --l-gold-display oklch(62%) da ~3.5:1 sobre crema, ~3.2:1 sobre muted y ~3.15:1 sobre lavanda (pasa 3:1 en texto grande). --l-gold-text oklch(50%) da ~5.7:1 y ~5.3:1 (pasa 4.5:1). --l-gold quedó solo en íconos y sobre fondo oscuro. RESUELTO.
- Barra fija: en landing-375.png ya no aparece en la primera vista y el microcopy "Pago único de $12 · Garantía de 7 días · Acceso inmediato" se lee completo. Código: IntersectionObserver, aria-hidden y tabIndex -1 cuando está oculta, focus-visible. RESUELTO.
- Garantía junto al CTA de compra: el check "Garantía del Primer Respiro: 7 días" está bajo "Quiero mi cuaderno hoy" (landing-oferta-375.png). Sub-check PASA.
- Movimiento: Revelar (fade+16px, 500ms, ease [0.16,1,0.3,1]), stagger de 70ms en "¿Te suena?" y en las 3 R (motion.li), $12 que cuenta en 600ms, acordeón con grid-rows a 300ms, useReducedMotion y motion-reduce. RESUELTO.
- Chips de ánimo deseleccionables. RESUELTO.

## Detalle de puntajes
USABILIDAD 31/40: h1:3 h2:4 h3:3 h4:3 h5:3 h6:3 h7:3 h8:3 h9:3 h10:3
CRAFT 15/20: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:3
COPY 14/20: idea:3 especificidad:2 emoción:3 oferta:3 acción:3
FIDELIDAD: FIEL (0 de 6 fallos). Los arreglos de contraste se quedaron en el mismo tono (hue 65-75) y no rompen la familia del acento.

Gate de carga cognitiva: 3 fallas (no es crítico). (a) Decisión de ánimo con 5 opciones. (b) El párrafo del bono Ana ocupa ~7 líneas. (c) Las tarjetas de beneficios parecen interactivas y no hacen nada.
CTA héroe vivo: PASA.
Sub-checks de copy: Garantía nombrada junto al CTA de compra = PASA. Message-match = no verificable (no hay dato del anuncio).

## Por qué sigue NO LISTA (lo que falta para el gate doble)
Faltan 5 puntos en usabilidad (31/40, se pide 36), 1 en craft (15/20, se pide 16) y 2 en copy (14/20, se pide 16, con un eje en 2). Casi todo lo que queda depende de la dueña o del contrato de la referencia, no de la ejecución:

### ALTA (dueña)
1. [Copy, prueba] 0 testimonios y sin ancla de valor: eje especificidad 2/4. Mientras siga así, copy no llega a 16. → Cuando haya testimonios reales, poner 2-3 cerca de la oferta. Mientras tanto se puede sumar sin inventar nada: una página real del capítulo 2 como muestra ("mira una página por dentro") y un ancla honesta con el valor de cada pieza del stack.
2. [Bono Ana, "Conocer a Ana"] El enlace sale a psicologacristiana.lovable.app: el dominio contradice el aviso "Ana no es una psicóloga" y es un segundo tipo de acción que fuga tráfico antes de la compra (baja h8 y el eje acción de copy). → Renombrar el dominio a uno neutral. Opcional: convertir el botón en texto y entregar el acceso a Ana después de la compra.

### MEDIA (contrato de la referencia, se mantiene como nota)
3. [Tarjetas lavanda de beneficios] Parecen botones y no hacen nada (falla del gate cognitivo). → Si la dueña acepta un ajuste mínimo: bajar el fondo al tono de --l-muted y quitar la sensación de pill tapable, sin cambiar textos ni íconos.
4. ["$12" en oferta, hero y barra fija] Sin moneda para MX/AR/CL ("$" se lee como moneda local): riesgo de sorpresa en el checkout (h5). → "US$12" al menos en la línea "Pago único".
5. [Craft, identidad/jerarquía] No hay hairline degradé (ancla de conversión) y la página usa >3 tamaños de texto. Es lo que separa craft de 16/20. → Un único hairline degradé dorado de 1px en el borde de la tarjeta de oferta, sin cambiar nada más.

### BAJA
6. [Bono Ana] Párrafo de ~7 líneas a 375px. → Recortarlo a 3-4 líneas.
7. ["manifestar"] Palabra vetada en FICHA-AVATAR, usada en contraste; se mantiene por contrato. → Anotar la excepción en la ficha.
8. [FICHA-AVATAR.md] Sigue en BORRADOR y sin aprobar. El copy no es final hasta que la dueña la apruebe.
9. [landing-completo-375.png, ~y=6550px] A la escala de la captura completa parece verse un "$12" grande dentro o junto al bloque Ana. No lo pude confirmar a esa resolución: hay que revisar que el precio no esté duplicado (en landing-oferta-375.png se ve bien).
