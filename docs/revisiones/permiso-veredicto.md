# VEREDICTO revisor-visual — Tu permiso de hoy (capa de afirmación diaria) — ronda 6
Fecha: 2026-12-11 17:00
Screenshot: docs/revisiones/permiso-375.png
Usabilidad: 37/40
Craft: 17/20
Copy (si vende): N-A
Fidelidad (si hubo referencia): N-A
Veredicto: LISTA
Top defectos: 1) Estado dicho (permiso-dicho-375.png, borde derecho desde y≈64 css hasta el final): VOLVIÓ la barra gris de scroll. Con el enlace "¿Fue sin querer? Deshacer" + pb-16 el contenido de este estado roza o supera el alto del viewport (812 css), así que hay un desborde real de unos px y rebota al hacer scroll → en el estado dicho bajar pb-16 a pb-8 (o mt-6→mt-4 entre panel y CTA) y volver a medir scrollHeight-clientHeight=0 en el div overflow-y-auto de Capa con dicho=true. 2) Vista principal (permiso-375.png): las ramitas de lavanda de la izquierda llegan a x≈125 css y su flor queda a 10px del inicio de "Para cuando sientas…". A primera vista parece que la decoración toca el texto → bajarlas a opacity-40 o correrlas a left-1 / -bottom-4. 3) Estado dicho, panel "Ya es tuyo": el enlace "Deshacer" está en ciruela subrayado, con el mismo peso que el enlace "Mis permisos guardados", y compite con el CTA "Volver a mi refugio" → pasarlo a text-secondary 13px con subrayado punteado, para que siga visible pero en tercer plano. Ninguno bloquea: la pantalla cumple el gate doble (37/40, 17/20). El defecto 1 se corrige en el próximo commit.
