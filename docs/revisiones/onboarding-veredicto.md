# VEREDICTO revisor-visual — onboarding
Fecha: 2026-12-04 18:30
Screenshot: docs/revisiones/onboarding-375.png
Usabilidad: 36/40
Craft: 17/20
Copy (si vende): 16/20
Fidelidad (si hubo referencia): FIEL
Veredicto: LISTA
Top defectos: (1) paso 02: siguen quedando unos 180px de crema vacía entre la carta y "Continuar" (la carta no queda centrada); (2) paso 08 mientras respiras: quedan unos 200px vacíos entre "Exhala… / quedan 24 s" y "Terminar antes"; (3) el "100%" del paso 10 y el anillo de respiración avanzan en línea recta (saltos de 3 cada 28ms / transition linear 1s), no con el easing de la ficha; (4) los CTAs intermedios siguen siendo genéricos ("Empezar", "Continuar") frente al final, que va en primera persona; (5) paso 10 sin conexión: el CTA queda deshabilitado. Hoy se acepta porque lo explica, pero conviene que quede vivo y muestre el aviso al tocarlo.
Pasadas anteriores: 29/40·14/20·14/20 → 32/40·15/20·16/20 → 34/40·17/20·16/20

---

## Detalle de puntajes

USABILIDAD: 36/40 (h1:4 h2:4 h3:3 h4:3 h5:4 h6:4 h7:3 h8:3 h9:4 h10:4)
CRAFT: 17/20 (jerarquía:3 profundidad:4 identidad:4 movimiento:3 encaje:3)
COPY: 16/20 (idea:3 especificidad:3 emoción:4 oferta:3 acción:3). Ningún eje queda en 2 o menos.
FIDELIDAD: FIEL (0 de 6 fallos frente a app-combinada.png): modo claro, ámbar #8F5C0E, Playfair + Montserrat + script ciruela, radios de 20px y píldora, relieve 3D, el termómetro con gotas lavanda.

## Qué se corrigió desde la pasada anterior (verificado)
- Paso 08 respirando: ya no aparece la píldora apagada. Durante la práctica hay un anillo ámbar que se dibuja alrededor del círculo (Onboarding.tsx:767-782), la fase "Inhala…/Exhala…" con "Respiración 1 de 3 · quedan 24 s" en aria-live y solo "Terminar antes". "Terminé" aparece al acabar. OK (sube h1 y h4).
- Paso 10: el "100%" ahora va en text-primary con display 2xl (línea 935) y pesa como héroe. El subtítulo ya no repite: "Una carta de Lía al día, tus 3 minutos y tu muro de flores." OK.
- Paso 01: "Hola, soy <Lía en acento>." OK.
- CTA final: "Quiero seguir con Lía" (primera persona). OK.
- Pasos 04 y 06: la NotaLia quedó dentro del bloque centrado y el hueco grande desapareció. Paso 09: el contenido quedó centrado con my-auto pt-6. OK.

## Gate de carga cognitiva: 0 fallas
≤4 opciones por decisión, 1 acción primaria, 1 campo, ≤4 líneas por bloque, el "qué sigue" es obvio y no hay elementos falsamente interactivos.

## CTA héroe vivo
- Contraste ámbar/crema, tap :active de 3px en 120ms, 56px de alto y ancho completo: OK. En los pasos 02 y 03 valida al tocar con role=alert: OK.
- Paso 10: disabled={!enLinea} cuando no hay conexión (línea 981). Es aceptable porque lo explica debajo, pero ver el defecto 5.

## Anclas de conversión
- Titular con énfasis: OK en los pasos 01, 05, 09 y 10.
- Hairline degradé (2 por vista), checks custom con la gota ámbar y chips SVG sin emojis: OK.
- Secciones distinguibles y texto AA: OK.

## Hallazgos por severidad

### MEDIA
1. **Paso 02, hueco de unos 180px** entre la tarjeta "Tu primera carta" y el CTA. Con el teclado abierto (autoFocus) casi no se ve, por eso no bloquea. Fix: en lugar de my-auto py-8, envuelve la tarjeta en `flex flex-1 items-center` o súbela con mt-8 y sin my-auto.
2. **Paso 08 en curso, unos 200px vacíos** bajo el conteo. Fix: agranda el círculo a unos 18rem mientras respiras, o baja el bloque de fase con mt-auto para acercarlo a "Terminar antes".

### BAJA
3. Easing lineal en el conteo del % (línea 912) y en el anillo (línea 780). Fix: usa animate() de motion con [0.16,1,0.3,1] para el %. En el anillo, cambia linear por un ease-in-out que acompañe la inhalación.
4. CTAs intermedios genéricos. Fix: "Empezar" → "Conocer a Lía". "Continuar" del 02 → "Así me llamo". "Continuar" del 05 → "Quiero probarlo".
5. CTA del paso 10 deshabilitado sin conexión. Fix: déjalo habilitado y, al tocarlo sin conexión, muestra el aviso con role=alert.
6. FICHA-AVATAR sigue en borrador: el copy se puntuó por lo que se ve en pantalla. Revalidar cuando la dueña la apruebe.

## Verificación en código (h3/h7/movimiento)
- h3: hay volver en los pasos 02 a 08, "Ahora no, la hago después", "Terminar antes" y la retoma ("Seguir donde quedé"). No hay acciones destructivas.
- h7: given-name, Enter envía, avance automático con bloqueo de doble toque, flechas en los radiogroups y retoma desde localStorage.
- Movimiento: stagger de 70ms, conteo del %, anillos que se dibujan, tap de 120ms, AnimatePresence entre pasos, lavanda que crece con spring, check con spring y useReducedMotion en todos los pasos. No hay modales.

## Gate doble
36/40 (≥36) y 17/20 (≥16). Copy 16/20 (≥16, ningún eje ≤2). Fidelidad FIEL. Resultado: LISTA, justo en el umbral. Los defectos 1 y 2 son los que más cuesta mantener: si vuelve a aparecer vacío muerto, cae de nuevo bajo el gate.
