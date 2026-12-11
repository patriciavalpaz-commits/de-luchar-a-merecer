# VEREDICTO revisor-visual — Fondo de pantalla del día (VistaFondo, Mi Refugio) — ronda 3
Fecha: 2026-12-11 14:00
Screenshot: docs/revisiones/fondo-375.png
Usabilidad: 36/40
Craft: 17/20
Copy (si vende): N-A
Fidelidad (si hubo referencia): N-A
Veredicto: LISTA
Top defectos: (pasa el gate justo; ninguno bloquea, pero los 3 primeros conviene corregirlos para no perder margen) 1) CTA en computadora: dice "Guardar en mi celular" y después avisa "Quedó en tus descargas", y el texto no coincide con lo que pasó -> si matchMedia('(pointer: coarse)') es falso, rotular "Descargar la imagen". 2) Enlace "Abrir la imagen" del aviso de error (PermisoVista.tsx L309): es un enlace en línea de unos 20px de alto, menos que el mínimo táctil de 44px -> inline-flex min-h-11 items-center. 3) Vista previa: la fecha y la hora no llevan ninguna aclaración, y la usuaria puede creer que la hora queda impresa en la imagen. Además se congelan al montar (useState) -> nota de 13px bajo el marco "La hora es de muestra" o rotular la zona, y actualizar la hora cada 30 s o mostrarla sin los minutos exactos. 4) Error al crear ("No pudimos crear la imagen.") da solo "Intentar de nuevo", sin ninguna pista -> agregar "Cierra otras apps y vuelve a intentarlo" o un fallback a la tarjeta como imagen. 5) Fuera de alcance (pantalla secundaria permiso-mios-375.png): más del 50% inferior queda vacío bajo 2 tarjetas -> llevar "Escribir otro permiso" como CTA visible o centrar el bloque.
