# VEREDICTO revisor-visual — entrar
Fecha: 2026-12-11 14:00
Screenshot: docs/revisiones/entrar-375.png
Usabilidad: 37/40
Craft: 16/20
Copy (si vende): N-A
Fidelidad (si hubo referencia): N-A
Veredicto: LISTA
Top defectos: (1) la sombra de la tarjeta de ayuda sigue recortada: un canto recto tenue de borde a borde bajo la tarjeta (2) el toggle de ayuda a 16px semibold compite con el cuerpo en jerarquía (3) no hay transición de salida entre el paso del correo y el del código

---

Ronda 3. Capturas puntuadas: entrar-375.png, entrar-error-375.png, entrar-ayuda-375.png, entrar-codigo-375.png (ronda 2, sin cambios visuales en ese estado), entrar-codigo-error-375.png.
Código verificado: components/app/entrar/Entrar.tsx (avisos accionables l.37-40, bloque centrado l.160, toggle 16px l.307, contenedor de ayuda l.324), components/app/app.css (.campo-3d[aria-invalid] l.243-247).
Coherencia con refugio-hoy-375.png y con la FICHA-ARTE: sin desvíos (Playfair 30, Montserrat, CTA ámbar #8F5C0E, cards de 20px, botones píldora, relieve 3D).

USABILIDAD: 37/40 (h1:4 h2:4 h3:3 h4:3 h5:4 h6:4 h7:4 h8:3 h9:4 h10:4)
CRAFT:      16/20 (jerarquía:3 profundidad:4 identidad:3 movimiento:3 encaje:3)
UMBRAL: PASA (37/40 >= 36 y 16/20 >= 16). Craft queda justo en el mínimo, sin margen.

GATE DE CARGA COGNITIVA: 8/8 OK.
CTA HÉROE VIVO: 4/4 OK.

## Corregido en la ronda 3 (verificado)
- Campo en error con borde y halo rojo, también con foco (entrar-error y entrar-codigo-error). Campo y aviso ya dicen lo mismo.
- Avisos accionables según lo que falta ("Le falta la @…", "Le falta el final…", "Quítale los espacios…").
- Escala tipográfica a 4 tamaños: 30/16/14/13.
- Bloque principal centrado: el aire muerto se reparte arriba y abajo y el footer queda al fondo.

## Hallazgos pendientes (no bloquean)

### BAJA
1. [Bajo la tarjeta de ayuda abierta, entrar-ayuda-375.png, unos y=850-865 CSS] El -mx-2/pb-3 no alcanza para el desenfoque de --elev-2: sigue viéndose un canto recto tenue de borde a borde donde termina el contenedor animado (es lo que deja encaje en 3). -> Poner `overflow: visible` en `onAnimationComplete` (y volver a `hidden` solo durante la animación), o subir el colchón a `-mx-4 px-4 pb-6`.
2. [Toggle "¿Compraste y no te llega el código?"] A 16px semibold pesa casi como el subtítulo y compite con él. -> Opcional: color --text-secondary o peso 500, para que se lea como ayuda y no como segundo título.
3. [Cambio de paso] El formulario del correo desaparece sin salida y el del código entra con un fade-up. -> Opcional: AnimatePresence mode="wait" con salida de opacidad en 150ms.
4. [Identidad] Falta el detalle firma de la ficha (script "Merecer" o ramita de lavanda); la identidad se apoya solo en la foto de Lía y en el relieve. -> Opcional: una ramita de lavanda sutil junto al H1 o en la tarjeta.

## Verificado en código
- h1: Loader2 + aria-busy, cuenta regresiva, verificación automática con 6 dígitos.
- h3: hay "Usar otro correo"; la ayuda se abre y se cierra. No hay acciones destructivas.
- h7: one-time-code, inputMode, pegar, envío automático, Enter, redirección si ya hay sesión, enlace mágico como alternativa.
- Reduced-motion: .entra, .btn-3d, Loader2 (motion-reduce) y la ayuda (useReducedMotion) lo respetan.
