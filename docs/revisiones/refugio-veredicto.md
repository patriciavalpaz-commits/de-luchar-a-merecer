# VEREDICTO revisor-visual — refugio (Mi Refugio: Hoy + Mi ruta + Mi muro + Yo + capas) — RONDA 4
Fecha: 2026-12-11 17:00
Screenshot: docs/revisiones/refugio-hoy-375.png
Usabilidad: 36/40
Craft: 16/20
Copy (si vende): N-A
Fidelidad (si hubo referencia): FIEL
Veredicto: LISTA
Top defectos: (1) la micropráctica del paso 9 sigue en 5 líneas, con "abajo." sola en la última; (2) el deshacer solo existe en la celebración: si se cierra, ya no hay forma de desmarcar el paso de hoy; (3) la capa del paso empuja la alarma a la segunda pantalla de scroll; (4) en el estado "hecho", el adelanto de mañana queda cortado por la barra en la primera vista.

## Detalle
USABILIDAD 36/40 — h1:3 h2:4 h3:3 h4:4 h5:3 h6:4 h7:3 h8:4 h9:3 h10:4
CRAFT 16/20 — jerarquía:3 profundidad:3 identidad:4 movimiento:3 encaje:3
FIDELIDAD vs docs/revisiones/app-combinada.png: 0 de 6 fallos.

Pasa el gate doble justo en el umbral (36/40 y 16/20). No hay margen: cualquier regresión la vuelve NO LISTA.

Verificado (ronda 3 → 4):
- Deshacer en código, Refugio.tsx líneas 119-130. Solo revierte si hechos[n] es de hoy, borra dias[hoy].paso si coincide y reabre el paso. En la captura de celebración se ve "¿Lo marcaste sin querer? Deshacer". h3 sube de 2 a 3.
- El material de apoyo del cuaderno ya aparece en el paso (respiración en 4 pasos numerados, caja "Si hoy no puedes con más"). La micropráctica ahora apunta a algo que existe.
- Alarma: "Tu alarma" + "3 minutos · te aviso cuando se acabe".
- Estado "hecho": el aire muerto se reemplazó por el adelanto hundido "Paso 10 · Tu primer 'no' amable".

Gate de carga cognitiva: 1 falla, no crítica (micropráctica en 5 líneas).
CTA héroe vivo: 4/4.

## Correcciones recomendadas (no bloquean; suben margen sobre el umbral)
1. Texto de la micropráctica del paso 9 (datos generados por scripts/generar-pasos-app.cjs → PasoVista.tsx): recortar a 4 líneas o menos, por ejemplo "Elige tu momento fijo de 3 minutos (al despertar, en el carro, antes de dormir). Hoy úsalo con la respiración de abajo.".
2. components/app/refugio/Hoy.tsx (estado hecho): agregar un deshacer también en la tarjeta de "Volver a leer mi paso de hoy" o dentro del PasoVista cuando hecho=true ("Desmarcar"), para que el deshacer no dependa de no cerrar la celebración.
3. components/app/refugio/PasoVista.tsx: poner la alarma ANTES de los 4 pasos numerados (o un ancla "Ir a la alarma"). La acción del paso no debería quedar a 2 pantallas de scroll.
4. components/app/refugio/Hoy.tsx (estado hecho): reducir el espacio entre "Volver a leer" y el adelanto (mt-6 → mt-4) para que el adelanto entre entero sobre la barra a 375px.
