# ESTADO — De Luchar a Merecer
Última actualización: 2026-12-05 | Sesión actual: 1

⏸️ CHECKPOINT (2026-12-05) — PUBLICADO EN https://delucharamerecer.com ✅ (www y http → 308 al apex). GitHub privado patriciavalpaz-commits/de-luchar-a-merecer (main, SHA c67d160) · Vercel team patriciavalpaz-6421s-projects, proyecto de-luchar-a-merecer (prj_OkPk1Pc5ImIJWsa0MKuzKEXCPCi7) conectado al repo (Git integration) · dominio comprado en Vercel (DNS de Vercel). Verificado en vivo: todas las rutas 200, audio suena, sin desborde, consola limpia (docs/revisiones/produccion-*.png). Pendiente 62/P8: confirmar que el próximo push despliega solo (se prueba con el commit de los QR). Sin variables de entorno aún (checkout Hotmart de la app muestra "abre muy pronto"). QR ✅ (2026-12-05): 3 QR en las aperturas de etapa del cuaderno (productos/workbook/qr/qr.json + PNG; armar.js los inserta; "Unos 2 minutos"), PDF rearmado 81 págs, los 3 QR decodificados → /escuchar/{reconocer,recuperarte,recibir} (docs/revisiones/cuaderno-qr-etapa-2.png). Garantía del cuaderno: 7 días (confirmada).
LANDING NUEVA (2026-12-05): réplica de la referencia Lovable de la dueña (de-luchar-a-merecer.lovable.app) en components/landing-ref/ (la vieja components/landing/ queda sin usar). Desvíos por veracidad: Ana→RUTH (2026-12-05, ruth-tu-companera-de-fe.lovable.app) = chat con IA (no "psicóloga"), prácticas 1-3 min (no 5), dorados oscurecidos para AA, footer con Reembolsos, flechas+arrastre en carruseles (escritorio), barra fija aparece tras el CTA del hero, "Pago único · USD". Revisor: FIEL · 31/40 · 15/20 · copy 14/20 (NO pasa umbral: faltan prueba real/testimonios, tarjetas de beneficios parecen botones, 5 chips de ánimo — casi todo es contrato de la dueña o pendiente suyo). La dueña la aprobó ("todo está perfecto") → publicada. Próximo: subir a Hotmart (PDF + Bono 1 mp3 + bonos 2/3) → links de pago → login → app interna.

⏸️ (2026-12-17) REGISTRO PROPIO DE ERRORES (en vez de Sentry: sin cuenta ni costo). Tabla errores_web (RLS sin políticas, nadie la lee directo) + RPC registrar_error_web (anon, agrupa por día+firma, tope 300 distintos/día) + admin_errores_web (solo es_admin). Captura: components/medir/VigiaErrores.tsx (window error/unhandledrejection, filtra extensiones), app/error.tsx y global-error.tsx, instrumentation.ts onRequestError (servidor). lib/errores.ts limpia correos/números/tokens; localhost y ?qa=1 → es_qa. Panel: Salud muestra total + 5 recientes; aviso si ≥5 en 7 días. Probado: anon no lee/inserta/consulta resumen, clienta bloqueada, admin ve datos; captura real en navegador ok. Screenshot docs/revisiones/admin-salud-errores-375.png — sin revisor (sección secundaria).
⏸️ (2026-12-17) config_hotmart: producto_unico:9168250 = cuaderno · producto_unico:9168653 = kit (ventas se registran en pagos, sin acceso a la app). Webhooks propios en Hotmart para cuaderno y kit (misma URL, v2.0.0) — pruebas recibidas y aceptadas (firma ok) 2026-12-17. Falta validar con la primera venta real.
⏸️ CHECKPOINT — Fase: PRODUCTOS PDF TERMINADOS. Workbook 81 págs (productos/workbook/De-Luchar-a-Merecer-Cuaderno.pdf) · Bono 2 Cartas 22 págs y Bono 3 Frases 15 págs (productos/bonos/*.pdf). Landing pendiente de 4ª pasada del revisor tras entregas de la dueña.
⏸️ CHECKPOINT (2026-12-05) — Web publicada en delucharamerecer.com con la landing nueva (Ruth en lugar de Ana). Cuaderno: las 3 cajitas de audio rediseñadas como la referencia de la dueña (play, título mayúsculas, botón con enlace y QR), clases .caja-audio en estilos-cuaderno.css + cajaAudio() en armar.js. Commits con el correo noreply de GitHub. Siguiente: subir PDF y bonos a Hotmart.
⏸️ CHECKPOINT (2026-12-05) — Auditoría de los 3 PDF: 34 correcciones de ortografía/redacción/concordancia (micropráctica sin guion, regionalismos → neutro, concordancias, comillas anidadas). Páginas con hueco > ~100px ahora reciben renglones "Mis notas" (productos/notas.js, clase .con-notas, etiqueta por data-notas). Imprimir con Edge --virtual-time-budget=15000 para que corra el script. Cuaderno 81 págs · Cartas 22 · Frases 15.
⏸️ CHECKPOINT (2026-12-05) — OFERTA NUEVA (decisión de la dueña): Workbook $12 + 2 bonos (Cartas, Frases). ORDER BUMP = "Kit de Rescate Exprés: 60 Segundos para Soltar la Carga" (US$5 sugerido): 4 audios (guiones en productos/order-bump/, la dueña graba en ElevenLabs) + 6 Tarjetas de Permiso 1080x1920 (order-bump/tarjetas/) + Guía rápida 1 pág (Guia-Rapida-Kit-de-Rescate.pdf) + copy Hotmart (1-COPY-HOTMART.md). Audio "Permiso para soltar" MOVIDO al kit como audio 5 (decisión dueña); landing actualizada (Bono 1 Cartas, Bono 2 Frases) y publicada; audios grabados por la dueña (1:11, 0:56, 1:19, 1:03) normalizados a -16 LUFS en order-bump/audios-final/ + copia en Escritorio/DE LUCHAR A MERECER - EBOOK/FINAL - Kit…; guía con duraciones reales.
Cómo se arman: node productos/workbook/armar.js · node productos/bonos/armar-cartas.js · node productos/bonos/armar-frases.js → HTML → PDF con Edge headless (el PDF aparece unos segundos DESPUÉS de que el comando termina: esperar/consultar el archivo). Verificar cortes copiando a web/public/_cuaderno-preview (temporal, BORRAR después) y midiendo con Playwright.
Audios: guiones listos en productos/audios/ (GUIONES-DE-AUDIO.md + 5 .txt para copiar; voz con IA tipo ElevenLabs, música con Suno, mezcla en CapCut). Pendiente dueña: grabar, subir y pasar enlaces → yo genero QR en el cuaderno + muestra 30s en la landing.
APP — Protocolo A/B/C de la pantalla principal "Mi Refugio Hoy" PRESENTADO (2026-12-03): docs/revisiones/direcciones-abc.html + .png. A = El jardín de hoy (Muro de Florecimiento al frente) · B = La carta de Lía (carta diaria + termómetro deslizable) · C = La ruta de las 3 R (mapa de 21 pasos en banda ciruela). Misma paleta/fuentes del tablero (contrato); divergen en composición y dispositivo. Fuentes verificadas (Playfair/Montserrat/Great Vibes cargan).
DECIDIDO: le gustaron las 3 → Hoy = B (carta de Lía) · Mi ruta = C · Mi muro = A · Yo (ver FICHA-ARTE Trazabilidad). + RELIEVE táctil en botones/tarjetas pedido por la dueña → mockup docs/revisiones/app-combinada.html/.png (Hoy · Mi ruta · Mi muro). Relieve APROBADO por la dueña (2026-12-03).
Imágenes nuevas de Lía (dueña, 2026-12-03) en productos/assets + web/public/img (900px webp): lia-ventana (lluvia, cansada → Reconocer / onboarding "cómo llegas") · lia-respira (meditando → práctica 3 min / Recuperarte / audio Permiso para soltar) · lia-libre (bailando → Recibir / celebración / paywall) · lia-esperanza (mira al cielo → bienvenida del onboarding). Son ilustraciones del personaje, no testimonios.
ONBOARDING + PAYWALL ✅ LISTOS (2026-12-04) tras 4-5 pasadas del revisor-visual. Onboarding /app/bienvenida: 36/40 · 17/20 · copy 16/20 · FIEL (docs/revisiones/onboarding-veredicto.md, capturas onboarding-375.png + onboarding/paso-XX). Paywall /app/plan: 36/40 · 17/20 · copy 18/20 · FIEL (paywall-veredicto.md, paywall-375/-completo/-mensual.png; capturado con URL de prueba local en .env.local, ya borrado). tsc ✓ lint ✓ build ✓. Ambos en el umbral exacto: no agregar aire vacío (pasos 02 y 08 tienen ~180px libres, mejora opcional).
Copy PROVISIONAL hasta aprobar FICHA-AVATAR (4/10 VoC). Paywall: titular = dolor elegido ("ya no tienes que poder con todo") + 3 R, beneficios personalizados, línea de tiempo (hoy / 7 días / primer cobro US$ con fecha), anual preseleccionado ciruela, precio cuenta animado, CTA fijo + "Ahora no" en la barra; X vuelve a la bienvenida. Sin garantía ni prueba social. Checkout: NEXT_PUBLIC_HOTMART_APP_ANUAL_URL / _MENSUAL_URL (faltan → aviso "abre muy pronto").
AUDIOS ElevenLabs recibidos (2026-12-04) en OneDrive\Escritorio\DE LUCHAR A MERECER - EBOOK\audios de lia elevenlabs: "bienvenida" 22s = muestra landing · "uno" 2:06 = Etapa 1 · "Dos" 1:59 = Etapa 2 · "tres" 1:57 = Etapa 3 · "ultimo" 3:11 = Bono Permiso para soltar. Solo voz (falta confirmar música). Pendiente: decidir dónde se alojan → QR del cuaderno + muestra en la landing.
AUDIOS EN LA WEB (2026-12-04): normalizados a -16 LUFS, mono 80k → web/public/audio (lia-muestra, etapa-1-reconocer, etapa-2-recuperarte, etapa-3-recibir). Bono "Permiso para soltar" NO va público: productos/audios/finales/Bono-1-Permiso-para-soltar.mp3 (128k) para subir a Hotmart. Reproductor components/audio/ReproductorLia.tsx (preload none, estados cargando/error/terminado, barra con teclado). Landing: muestra real en la hoja 3 de "Por dentro". Páginas QR fijas noindex /escuchar/reconocer · /recuperarte · /recibir (components/audio/PaginaEtapa.tsx; rutas fijas porque los QR impresos no cambian). Capturas docs/revisiones/audios/. Sin revisor: pantallas secundarias + 1 tarjeta de la landing. tsc ✓ lint ✓ build ✓.
PENDIENTE QR: falta el DOMINIO definitivo (no hay deploy ni dominio aún). Con él: generar QR → reemplazar los 3 recuadros "Aquí va el código QR" (etapa 1 en workbook.html; etapas 2-3 en armar.js apertura()) y cambiar "unos 4 minutos" → 2 → rearmar PDF.
DOMINIO ELEGIDO por la dueña (2026-12-05): delucharamerecer.com (prefirió .com por confianza; falta que lo compre — Vercel US$12.03 fijo o Cloudflare ~US$11 fijo). Datos previos: RECOMENDADO delucharamerecer.com (disponible, US$12.03/año en Vercel, renovación igual; consultado hoy). Alternativas libres: refugiodelia.com, ahorarecibo.com, delucharamerecer.app (US$9.99 1er año, US$15 renovación). App vive en el mismo dominio (/app/...), QR en /escuchar/... Pendiente: que la dueña lo compre (decisión de dinero suya).
Siguiente: dominio + deploy (62/08) → QR → login → app interna (Hoy, Mi ruta, Mi muro, Yo).

## Qué es (3 líneas)
Workbook + app web para mujeres agotadas de "poder con todo" que quieren descansar, pedir y recibir sin
culpa. Embudo: workbook $12 (pago único) → order bump $5 → upsell app por suscripción.

## Promesa central
"De Luchar a Merecer ayuda a la mujer que lo sostiene todo a descansar, pedir y recibir sin culpa,
sin sumar otra obligación, mediante las 3 R de Lía (Reconocer · Recuperarte · Recibir) en 1-3 minutos al día."

## Reporte de validación (Sesión 1)
- Veredicto: Viable con ajustes (mercado saturado de "merecimiento"; diferencia = app + tono anti-manifestación)
- Referencias Hotmart: ver FICHA-MERCADO §1 (ebooks $9-14, reto 21 días $29, cursos $254-369)
- Oportunidad: la competencia es PDF/curso + promesas esotéricas; nadie acompaña a diario con baja exigencia

## Identidad de marca (de la dueña — tablero de marca = CONTRATO)
- Protagonista: Lía, 28 años (personaje; nunca presentarla como testimonio real)
- Paleta tablero: rosa empolvado #D8B6C4 · lavanda #B7A3C7 · champagne #C6A36A · salvia #A6AD98 · azul grisáceo #747D8A · terracota #B978SE (hex ilegible en el tablero — confirmar)
- Paleta prompt app: crema #FAF5EE · marfil #FFFDF9 · borde #E6D8C3 · lavanda #8E7CC3/#EFEAF9 · botón ámbar #C88A2B (hover #B2761E) · texto #231F20 · check oliva #4E7A51
- Tipografías: Playfair Display (títulos) · Montserrat (texto) · Great Vibes (solo detalles)
- FICHA-ARTE.md: creada 2026-12-03 (tokens: crema #FAF5EE · acento ámbar tostado #8F5C0E por AA · Playfair+Montserrat+Great Vibes) — aprobación de la dueña pendiente

## Avatar y venta
- FICHA-AVATAR.md: BORRADOR, no aprobada (faltan 6+ frases VoC)
- Resumen: mujer 30-45 que sostiene todo · dolor #1 "Estoy cansada de tener que poder con todo" ·
  deseo #1 "descansar sin culpa" · consciencia 2 · sofisticación 4
- Voz narradora: Lía en primera persona, de igual a igual (decidido 2026-12-03)

## Estrategia de monetización (decidida 2026-12-03 — reemplaza "oferta única")
- Entrada: Workbook "De Luchar a Merecer" (21 pasos, método 3 R) $12 · GARANTÍA 7 DÍAS (confirmada por la dueña 2026-12-05) + Bono 1 audio "Permiso para soltar" + Bono 2 "Cartas para mi nueva versión"
- Order bump: Bono 3 "Frases para pedir y decir no sin culpa" $5
- Upsell: App fundadora $7.99/mes o $39/año, 7 días gratis; garantía 14 días (verificar)
- Puente: al final de cada capítulo, "Haz esta práctica en la app"
- Justificación: tráfico frío de Meta sin audiencia → entrada barata en el rango del nicho ($9-14);
  la app es hábito diario → suscripción
- Excluido del copy: manifestación, decretos, promesas de dinero
- Audios (2026-12-03): FASE 1 lanzamiento (8): muestra 30s landing · "Permiso para soltar" (regalo) ·
  3 audios QR en workbook (1 por R) · 3 voces "Suelta la carga" 60s. FASE 2 (app): 21 audios "Lía te
  acompaña" (1 por paso) + "Dormir sin culpa" 8 min. Voz: PENDIENTE decisión de la dueña.

## Retención (pilar a)
- Loop: Gatillo (noche / mañana, estado emocional) → Acción (Termómetro + micro-acto 1 min) →
  Recompensa (mensaje de Lía según estado + flor en el Muro) → Inversión (Muro de Florecimiento crece;
  Carta del día 1 vuelve el día 21). Test historial: el Termómetro de hoy cambia la dosis de mañana.
- Sin rachas de castigo; si falta un día no pierde nada.

## Secuencia maestra
- Estado: Landing construida (venta del workbook). Ruta app futura: `/app` (diagnóstico → paywall → login → refugio)
- Landing: construida y verificada 2026-12-03 — kit canónico de 10 secciones · CTA único "Quiero soltar la carga" → checkout Hotmart (env NEXT_PUBLIC_HOTMART_CHECKOUT_URL; hoy cae a #oferta)
- DESVIACIÓN del kit: <Oferta> del kit solo modela suscripción → OfertaUnica.tsx (pago único, mismas piezas del kit, id oferta)
- DESVIACIÓN del kit: <AppPorDentro> (marcos de celular) → CuadernoPorDentro.tsx (hojas del cuaderno con contenido real)
- Revisor-visual: 1ª 29/40 · 13/20 · copy 14/20 → 2ª 32/40 · 15/20 · copy 16/20 · fidelidad FIEL (NO LISTA, gate 36/16). Después de la 2ª se corrigieron: texto del QR, feedback "Abriendo pago seguro…" + anti doble toque, objeción #2 en FAQ, radios, Recuperarte, conteo del precio, flor de lavanda. Falta 3ª pasada. Veredicto: docs/revisiones/landing-veredicto.md · screenshot: docs/revisiones/landing-375.png
- Onboarding, paywall, login, app interna, servicios externos: pendientes

## Workbook y bonos (decidido 2026-12-03)
- Dueña pide mínimo 45 páginas con información de calidad. Plan: ~55 págs (intro 9 + 21 pasos × 2-3 págs + 3 aperturas + cierre 4).
- Estructura fija de cada paso: Lía te cuenta → Lo que está pasando → Micro-práctica 1-3 min → Escríbelo aquí → Tu prueba de hoy → Frase para llevar.
- Formato: HTML con estilos compartidos (productos/estilos-cuaderno.css + tokens-cuaderno.css) → PDF tamaño Carta con Edge headless. QR de audios = recuadro pendiente hasta tener los audios.
- Audios: la dueña los creará con IA (dijo Suno); yo entrego los guiones/prompts cuando toque. Aviso dado: Suno hace canciones; para voz hablada conviene una herramienta de voz.
- Bonos: Bono 2 "Cartas para mi nueva versión" (PDF) · Bono 3 order bump "Frases para pedir y decir no sin culpa" (PDF) · Bono 1 audio "Permiso para soltar" (guion).

## Decisiones técnicas
- Carpeta propia del proyecto (separada de Leval Ungate, que vive en "App 1")
- Framework: Next.js (landing con SEO + app en el mismo proyecto) — decidido 2026-12-03
- Lía responde con textos pre-escritos por estado (sin IA por uso en la v1)
- Código en web/ (Next 16.5, React 19, Tailwind 4, motion, lucide) · preview: launch.json "luchar-merecer-web" puerto 3100
- Imagen hero: recorte del tablero de marca (public/img/lia-hero.webp, 480px — baja resolución; reemplazar por original)

## Pendientes del usuario
- [ ] Aprobar la ficha de clienta ideal
- [ ] Publicar el plan de 7 días de Facebook (con CTA en el día 7) y guardar comentarios/respuestas
- [ ] Enviar la imagen original de Lía en alta resolución
- [ ] Dar correo de soporte del negocio y nombre/país del titular para páginas legales
- [ ] Confirmar en Hotmart: plazo máximo de garantía y medios de pago para suscripción

## Problemas conocidos
- Landing (veredicto revisor, BLOQUEANTES de publicación): sin enlace de checkout Hotmart (CTA cae a #oferta) · sin correo de soporte · sin prueba social real (FICHA-AVATAR en borrador) · titular legal pendiente · sin audio muestra (falta voz)
- FICHA-MERCADO: medios de pago para suscripción por país NO verificados; garantía 14 días por confirmar
- FICHA-AVATAR en BORRADOR: VoC 4/10

⏸️ CHECKPOINT (2026-12-06) — Guía del Kit de Rescate TERMINADA: 4 págs (portada lia-esperanza + 5 cajitas de audio con botón y QR a Google Drive + tarjetas). Generador productos/order-bump/armar-guia.js (plantilla guia-plantilla.html). Drive: PRIMERO=1, SEGUNDO=2, TERCERO=3, CUARTO=4, Kit-5=5; los 5 QR verificados y enlaces públicos. PDF copiado a la carpeta FINAL del escritorio. Siguiente: Hotmart (producto cuaderno $12 + bonos, kit $5 como order bump).
⏸️ CHECKPOINT (2026-12-06) — Guía Hotmart entregada a la dueña: Escritorio/DE LUCHAR A MERECER - EBOOK/PASO A PASO - SUBIR A HOTMART.txt (2 productos pago único: cuaderno US$12 + bonos + clase Ruth; kit US$5 como order bump; garantía 7 días ambos). La dueña ejecuta en su cuenta. Al recibir el link pay.hotmart.com → poner NEXT_PUBLIC_HOTMART_CHECKOUT_URL en Vercel (no es secreto) + redeploy + verificar CTA en vivo.
⏸️ CHECKPOINT (2026-12-06) — Checkout Hotmart del cuaderno conectado: NEXT_PUBLIC_HOTMART_CHECKOUT_URL = https://pay.hotmart.com/H108823512L?checkoutMode=10 (Vercel, plain, prod+preview+dev). Todos los CTA de la landing usan CTA_HREF. Pendiente dueña: área de miembros (4 clases), aprobación, producto kit + order bump, prueba de compra real.
⏸️ (2026-12-06) Hotmart no acepta PNG en el Club → tarjetas juntas en order-bump/Tarjetas-de-Permiso.pdf (6 págs 1080x1920, de tarjetas-pdf.html); guía del kit actualizada (captura de pantalla de cada tarjeta).
⏸️ (2026-12-06) Imagen cuadrada del kit para Hotmart: order-bump/imagen-kit.html → Imagen-Kit-de-Rescate.png (1080x1080), copiada al escritorio.
⏸️ (2026-12-06) Checkout revisado en vivo (vista EE.UU.): cuaderno US$12 ✓, order bump del kit visible con la descripción ✓ US$5. PROBLEMAS a corregir por la dueña: (1) bump muestra precio tachado $27 / 81% (ancla falsa si el kit no se vende a $27); (2) cuenta regresiva roja 15 min con texto de relleno 'Texto - Cuenta regresiva activa' (urgencia falsa + placeholder) → desactivar; (3) nombre del kit en Hotmart '60 Segundos para Soltar-Kit de rescate Expres' (sin tildes).
⏸️ (2026-12-06) Hallazgo: pay.hotmart.com/H108823512L SIN checkoutMode no muestra reloj NI order bump; CON checkoutMode=10 (checkout personalizado) muestra reloj placeholder + bump con $27 tachado. Los cambios de la dueña aún no se reflejan → corregir dentro del checkout personalizado 10; $27 = precio del producto kit.
⏸️ (2026-12-06) Checkout corregido y verificado en vivo (checkoutMode=10): sin reloj, kit 'Kit de Rescate Exprés: 60 Segundos para Soltar la Carga' a US$5 sin tachado, cuaderno US$12. Banner del checkout dice 'Abundancia consciente' (sugerido cambiar; regla de no prometer abundancia). Siguiente: compra de prueba real + aprobación de ambos productos.
⏸️ (2026-12-06) Banner del checkout actualizado por la dueña: 'Abundancia consciente' → 'Recibir sin culpa' (verificado en vivo).

### ⏸️ CHECKPOINT 2026-12-07 — Bono "Mi Medidor de Merecer" (/medidor)
- App de bolsillo (PWA) construida: Hoy / Mi semana / En mi celular, fotos de Lía, solo localStorage (`dlam:medidor:v1`), meta 5 logros/día, celebración 1 vez/día, excepción lavanda en logros marcados (FICHA-ARTE).
- Revisor: ronda 3 = 31/40 · 17/20 (NO LISTA); arreglos aplicados + anillo en fila con la frase; ronda 6 = 36/40 · 18/20 LISTA (veredicto en docs/revisiones/medidor-hoy-veredicto.md).
- Siguiente: cerrar gate (≥36/40 · ≥16/20) → build → commit/push → verificar delucharamerecer.com/medidor en vivo → explicarle a la dueña cómo darlo como bono (link en Hotmart).
- 2026-12-07: Bono 3 "Mi Medidor de Merecer" agregado a la landing (INCLUYE + tarjeta con mockup tras la caja de precio, antes de Ruth); la barra fija se oculta cuando el CTA de precio está en vista. Revisor ronda 4: 36/40 · 16/20 · copy 17/20 LISTA. ⚠️ La dueña debe poner el enlace /medidor en el área de miembros de Hotmart (la landing promete "Recibes el enlace junto con tu cuaderno").
- 2026-12-08: Presentación del medidor (3 tarjetas tipo historia, al abrir por 1.ª vez y desde "Instalar") según 2 referencias de la dueña (amanecer + noche), con Lía y sin dinero/lujo. Revisor ronda 3: 36/40 · 17/20 · FIEL → LISTA. Sale CADA VEZ que se abre la app (decisión de la dueña 2026-12-08); se cierra con X o "Empezar mi medidor".

⏸️ CHECKPOINT (2026-12-11) — FASE 2 (app de suscripción "Mi Refugio") — app interna construida en /app/refugio (components/app/refugio/): Hoy (carta de Lía que cambia según el ánimo de días anteriores + termómetro + paso del día + "Suelta la carga 60 s") · Mi ruta (banda ciruela con mapa de 21 puntos + pestañas por etapa) · Mi muro (calendario mensual con ← →, 1 flor por día que vuelve, conteo animado) · Yo (nombre, avance, borrar datos con confirmación). Capas: paso completo (Lía te cuenta + micropráctica + alarma + material de apoyo del cuaderno + versión mínima + frase), celebración con flor y Deshacer, desmarcar el paso de hoy. Contenido: los 21 pasos se generan del cuaderno con scripts/generar-pasos-app.cjs (no editar pasos.ts a mano). Un paso nuevo por día, sin castigo si falta.
Revisor-visual ronda 4: 36/40 · 16/20 · FIEL → LISTA (justo en el umbral; docs/revisiones/refugio-veredicto.md, capturas refugio-*-375.png). Después se aplicaron 3 de sus 4 sugerencias opcionales (alarma antes del apoyo, desmarcar, margen).
Decisión técnica: por ahora guarda en el celular (localStorage dlam:refugio:v1) detrás de leerDatos/guardarDatos; al conectar Supabase solo cambian esas funciones.
⚠️ SIN PUBLICAR (commit local): /app/refugio no tiene puerta de pago ni inicio de sesión; si se publica, cualquiera con el enlace la usa gratis. Siguiente: servicios externos — Supabase (cuentas + RLS), login con enlace al correo, webhook de Hotmart de la suscripción (la dueña debe crear el producto de suscripción en Hotmart), luego publicar. Correo de soporte (2026-12-11, dado por la dueña): delucharamerecer@gmail.com → en Yo, pie de la landing, privacidad y reembolsos (publicado). /app/refugio da 404 en producción salvo REFUGIO_ABIERTO=1 (commit b55ede0).
HOTMART APP (2026-12-11): producto de suscripción "Mi Refugio — De Luchar a Merecer" con 2 planes, ambos con 7 días de prueba gratis (verificado en vivo). Mensual US$7.99: https://pay.hotmart.com/T108916200W?off=n77bwy6k&checkoutMode=6 · Anual US$39: https://pay.hotmart.com/T108916200W?off=9vmdc833 (el enlace sin ?off NO es el plan: no usarlo). Vendedor aparece como "LEVAL SHOP". Garantía 14 días: pendiente confirmar. Aún NO conectados al paywall (falta login + webhook).

⏸️ CHECKPOINT (2026-12-11) — CUENTAS + HOTMART CONECTADOS (código listo; falta config de la dueña)
Decisiones técnicas:
- Supabase propio: proyecto "de-luchar-a-merecer" (ref dhgwwppfhhpdutsebwuz, sa-east-1, plan gratis). Migración versionada en supabase/migrations/20261211_refugio_cuentas.sql.
- Tablas: accesos (1 fila por correo comprador, solo la escribe el webhook; RLS select por email del JWT) · refugios (avance jsonb + bienvenida por user_id; RLS por auth.uid()) · eventos_procesados (dedupe) · registro_webhook (todo intento) · pagos (libro venta/reembolso/contracargo, pk transacción+tipo) · config_hotmart (allowlist de ofertas n77bwy6k=mensual, 9vmdc833=anual; el id de producto se aprende del 1.er evento válido).
- Webhook = Supabase Edge Function hotmart-webhook (URL: https://dhgwwppfhhpdutsebwuz.supabase.co/functions/v1/hotmart-webhook, verify_jwt off). Hottok en tiempo constante (secreto HOTMART_HOTTOK en Supabase; si falta → 503 fail-secure). Lógica en SQL aplicar_evento_hotmart (una transacción): dedupe, orden por creation_date (un evento viejo no pisa), reembolso/contracargo terminales por transacción, atraso 7 días de gracia, cancelación = acceso hasta date_next_charge (o fin de prueba; si falta, +31 días), SWITCH_PLAN actualiza plan. Crea la cuenta sin contraseña (admin.createUser) al aprobar. Sin ventana anti-replay (Hotmart reintenta con el mismo evento; dedupe+orden lo cubren). Probado con 10 eventos simulados.
- ⚠️ VERIFICAR con la 1.ª compra real: qué marca el inicio de la prueba (hoy: valor 0 o status STARTED → 'prueba'; si no, queda 'activa' — el acceso es igual, solo cambia la métrica prueba→pago) y la forma real de SUBSCRIPTION_CANCELLATION/SWITCH_PLAN.
- Login (revisor entrar-veredicto.md ronda 3: 37/40 · 16/20 LISTA): código de 6 números + enlace (token_hash → /app/entrar/confirmar, funciona en otro navegador). signInWithOtp con shouldCreateUser:false (solo compradoras); respuesta uniforme (anti-enumeración). Ruta de rescate visible. /app → /app/entrar.
- Puerta en servidor: /app/refugio (Suspense + io()) → sin sesión: /app/entrar; sin acceso vigente: SinAcceso (terminada / detenida / ninguna). Proxy.ts renueva la sesión en /app/refugio y /app/entrar.
- Avance: localStorage por cuenta (dlam:refugio:v1:<uid>) + copia en refugios (subida 800 ms después, reintento al volver internet/al salir); al abrir se mezclan celular+cuenta sin perder nada. Bienvenida del onboarding sube a la cuenta. Yo: "Cerrar sesión" + borrar avance (celular y cuenta).
- Vercel: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, NEXT_PUBLIC_HOTMART_APP_ANUAL_URL/_MENSUAL_URL (públicas). Se quitó la traba REFUGIO_ABIERTO (la puerta ahora es el login).
Pendiente de la dueña (en orden): (1) Resend: cuenta + dominio delucharamerecer.com (yo pongo los registros DNS en Vercel) + clave → SMTP de Supabase; (2) Supabase Auth: Site URL, URL de retorno, plantilla del correo (código + enlace), desactivar registros nuevos; (3) Hotmart: webhook con la URL de arriba + eventos, copiar hottok a los secretos de la función; (4) compra de prueba real → verificar evento de prueba gratis.
⏸️ CHECKPOINT (2026-12-11) — "TU PERMISO DE HOY" (paquete de valor 1/4 aprobado por la dueña: 1 permiso → 2 fondo de pantalla → 4 estilo imagen Lía con audífonos → 3 carta al yo futuro; descartado: manifestar dinero/tablero de visión, widgets nativos, sonidos de fondo a V2).
- permisos.ts: 34 permisos en 6 temas (mundo de las Tarjetas de Permiso del Kit). Elección = mecanismo: ánimo de HOY → temas; sin ánimo → dolor de la bienvenida; fecha decide dentro del grupo, sin repetir los recientes; queda fijo al decirlo/guardarlo/escribir el suyo.
- Datos: Registro.permiso/dicho; Datos.guardados (ids) y propios ({id,texto,dia}); mezcla = unión. Decirlo cuenta como flor (esFlor). Deshacer si fue sin querer.
- PermisoVista.tsx (capa): permiso del día · Mis permisos (lista congelada, deshacer) · Escribir el mío (inicios sugeridos). Entrada en Hoy: enlace en línea bajo el termómetro (el botón del paso sigue en la primera vista). Capa ahora bloquea html+body y oculta la barra.
- Revisor: permiso-veredicto.md ronda 6 → 37/40 · 17/20 LISTA.
Siguiente del paquete: 2) fondo de pantalla del día descargable.
⏸️ CHECKPOINT (2026-12-11) — CORREO DE ENTRADA FUNCIONANDO EN VIVO
- Resend: dominio delucharamerecer.com verificado (registros creados por la integración Resend↔Vercel). SMTP de Supabase → smtp.resend.com, remitente acceso@delucharamerecer.com "Mi Refugio" (clave solo en Supabase, configurada por la dueña).
- Supabase Auth: plantilla Magic Link con docs/correos/codigo-de-entrada.html; registro libre APAGADO. El proyecto manda códigos de 8 dígitos (no se encontró el ajuste) → Entrar.tsx acepta 6–8 (commit c9a0b13).
- Cuenta de la dueña: delucharamerecer@gmail.com en auth.users + accesos (activa, anual, transaccion CUENTA-DE-LA-DUENA, hasta 2036). Probado: llega a Recibidos y entra.
- ⚠️ Verificar que Site URL = https://delucharamerecer.com y Redirect URL /app/entrar/confirmar quedaron guardados (los logs mostraban localhost:3000 antes).
- Pendiente dueña: webhook de Hotmart + HOTTOK, compra de prueba real.
- Fondo de pantalla del día (paquete 2/4) HECHO: fondo.ts dibuja 1080×2340 en canvas en el celular (sin servidor); VistaFondo en la capa del permiso (entrada: botón principal tras decirlo). Celular → hoja de compartir del sistema; computadora → descarga. Revisor fondo-veredicto.md ronda 3: 36/40 · 17/20 LISTA. Corazón renombrado a Favorito; Capa con ranura izquierda (volver en la fila de la X).
- Siguiente del paquete: 4) estilo imagen Lía con audífonos para portadas de audios/planes; 3) carta al yo futuro. Mejora pendiente menor: Mis permisos con mucho vacío abajo.

⏸️ CHECKPOINT (2026-12-11) — PORTADAS ILUSTRADAS (paquete 4/4) publicadas, commit 5921185
- `components/app/refugio/Portada.tsx`: Lía con tinte de atardecer, cintas de luz torcidas con brillos de 4 puntas (juego "amplia" con máscara antes del título; "compacta" para Hoy), destellos solo en cielo/bordes. Animadas con pathLength, estáticas con reduced-motion.
- Mi ruta: paso de hoy = portada grande (ilustraciones de cuerpo entero con horizonte, `portadaGrandeDePaso`), resto con miniatura de 64px (5 ilustraciones × 4 encuadres, sin repetir seguidas), audio de Lía por etapa con ReproductorLia (los mismos de los QR del cuaderno). Se quitó el botón duplicado "Hacer mi paso de hoy".
- Hoy: tarjeta ciruela con la ilustración a la derecha, tocable (tabIndex -1, el CTA es el equivalente accesible) y pegada al botón "Empezar".
- revisor-visual (6 rondas): CRAFT del paquete 16/20 ✓ · USABILIDAD 31/40 de la pantalla completa Hoy+Ruta ✗ — la brecha no son las portadas (0 defectos) sino la densidad general de Hoy (carta, 4 ánimos, permiso, 2 accesos, paso, CTA, suelta la carga). PENDIENTE: aligerar Hoy en una pasada propia.
- Usuario de prueba borrado.
- Siguiente: proponer a la dueña prompts para generar a Lía con audífonos (gratis en su ChatGPT) → paquete 3: carta al yo de dentro de 3 meses.

⏸️ CHECKPOINT (2026-12-11) — CARTA A LA TÚ DE DENTRO DE 3 MESES (paquete 3/4) — PAQUETE DE VALOR COMPLETO
- `CartaVista.tsx` (capa): Escribir (inicios sugeridos, mínimo 30 letras con aviso "Faltan N letras", máx 1200) · Sellada (cuenta regresiva, corregir solo el mismo día) · Llegó (sobre que se abre: solapa gira 0.4 s → la carta sube; "Desde que la escribiste": pasos y flores reales) · Mis cartas leídas.
- Datos: `datos.cartas` (CartaFutura {id, escrita, abre, texto, leida?}); abre = +3 meses (último día del mes si no existe). Corregir reemplaza el texto por id (nunca borra); mezclarDatos une por id y conserva leida.
- Entradas: aviso en Hoy cuando llega, tarjeta "Tu carta al futuro" en Yo. Borrar avance incluye las cartas.
- revisor-visual carta-veredicto.md ronda 4: 37/40 · 17/20 LISTA. Residuales menores: aire bajo "Léelas con calma"; 3 acciones al pie de Sellada.
- Pendiente: imágenes de Lía con audífonos (la dueña las genera con los prompts del Escritorio → convertir a webp y usarlas en Portada); aligerar Hoy.
- (2026-12-11) Imágenes de Lía con audífonos (6, hechas por la dueña) → public/img/lia-aud-{escucha,respira,suelta,descansa,recibe,camina}.webp (1200px, ~140KB). Portadas de audio por etapa, portada grande del paso de hoy y miniaturas (11 ilustraciones en rotación). Etiqueta "Escucha a Lía" bajada junto al título (arriba tapaba la cara). Sin revisor: variante de un tipo ya aprobado (portadas); capturas audifonos-*-375.png.

⏸️ CHECKPOINT (2026-12-11) — HOY ALIGERADO (pantalla principal)
- Una sola misión arriba: carta de Lía (dice POR QUÉ hoy según el ánimo anterior, ya no repite minutos) → portada grande del paso (Lía con audífonos, "Paso 9 de 21 · 8 hechos · etapa", barra de avance que se dibuja) → CTA → "O suelta la carga" (con cansada/abrumada: "Hoy basta: suelta en 60 segundos").
- Debajo, separado: ¿Cómo te sientes hoy? (píldora "Ayer" en el ánimo de ayer, segundo toque lo quita, respuesta en presente) + "Tu permiso de hoy →" (aparece al elegir).
- Se quitaron los atajos Mi muro/Mi ruta (duplicaban la barra de abajo). FICHA-ARTE actualizada.
- revisor-visual hoy-veredicto.md ronda 4: 36/40 · 17/20 LISTA. Pulido pendiente no bloqueante: explicar "Recuperarte"/"permiso" el primer día; tocar "Ayer" = registrar + abrir permiso.

⏸️ CHECKPOINT (2026-12-12) — AUDITORÍA 10/10 EJECUTADA (todo aprobado por la dueña)
- Diagnóstico: 7/10 (circuito compra→acceso sin cerrar, sin aviso de cobro, sin medición, legales sin suscripción).
- Capa 1 seguridad: cabeceras (CSP con self+Supabase, X-Frame DENY, nosniff, Referrer, Permissions) en next.config.ts. Webhook v2: el correo para crear la cuenta sale del mismo orden que la base (buyer→subscriber→subscription.user) y un reintento "duplicado" completa la cuenta si la 1ª vez falló.
- Capa 2: app/not-found.tsx, app/error.tsx, app/global-error.tsx (components/aviso/PaginaAviso.tsx). Captura docs/revisiones/no-encontrada-375.png.
- Capa 3: /terminos (suscripción, renovación, cancelación, +18), /privacidad (proveedores Supabase-Brasil/Vercel/Resend/Hotmart, transferencia, cookies, retención, derechos LATAM), /reembolsos (Mi Refugio), /cancelar NUEVA (enlazada desde Yo → "Mi suscripción"). Paywall: "El X y luego cada año/mes, solo si sigues". Titular legal SIGUE como placeholder (falta nombre y país de la dueña).
- Capa 4: cuaderno 84 págs con 3 páginas-puente a Mi Refugio (fin de etapa 1, 2 y al final) con QR a /app/bienvenida?origen=cuaderno-N (qr/qr.json app1-3 + qr-app-N.png). Copia: Escritorio/…/FINAL v2 - Cuaderno De Luchar a Merecer (con Mi Refugio).pdf. ⚠️ La dueña debe re-subirlo a Hotmart.
- Capa 5: medición propia anónima, tabla public.eventos (insert-only, lista cerrada) + lib/medir.ts (track, trackUnaVezAlDia) + components/medir/Medir.tsx. Eventos: landing_vista, checkout_iniciado (producto cuaderno|mi_refugio), bienvenida_vista, onboarding_iniciado/_paso_completado/_completado, paywall_visto, paywall_plan_elegido, login_completado, sesion_iniciada (1/día), paso_completado. origen = ?origen|utm_source|sck (primer toque). es_qa en localhost o ?qa=1. En dev StrictMode duplica vistas (en producción no).
- Capa 6: correos del ciclo (bienvenida, aviso 1 día antes del 1er cobro, 7 días antes de renovar anual, pago fallido) → función avisos-correo + avisos_pendientes() + avisos_enviados + pg_cron cada 15 min (llave en Vault). Probado: reloj→función OK; se detiene en 503 "falta RESEND_API_KEY". ⚠️ La dueña debe crear la clave en Resend y ponerla como secreto RESEND_API_KEY en Supabase → Edge Functions → Secrets.
- Capa 7: Hoy primer día explica la ruta y el permiso; tocar el ánimo "Ayer" lo registra y abre el permiso (probado). Carta: Llegó sin hueco (CTA en el grupo centrado), Sellada con "Mis cartas leídas" como enlace terciario. Capturas: hoy-primer-dia-375, hoy-ayer-permiso-375, carta-llego-375, carta-sellada-375, yo-suscripcion-375, legal-*-375, cuaderno-puente-1..3. Sin nueva ronda de revisor (cambios menores sobre pantallas ya aprobadas).
- Pendientes de la dueña: testimonios reales para la landing, decidir copias de seguridad (plan pago de Supabase).
- Titular legal: Patricia Valdez Paz, Estados Unidos (en /terminos y /privacidad). Garantía de la suscripción confirmada: 7 días.
- 2026-12-12: RESEND_API_KEY configurada (clave 'avisos-correo', solo envío). Prueba real OK: bienvenida enviada a la dirección de prueba de la dueña; registros de prueba borrados.
- 2026-12-12: HOTMART_HOTTOK configurado + webhook de Hotmart (producto Mi Refugio, 2.0.0, 9 eventos). Prueba de Hotmart: los 10 eventos de muestra llegaron con firma válida y se descartaron (producto de prueba). 
- 2026-12-12: COMPRA REAL DE PRUEBA OK de punta a punta (plan mensual, prueba gratis): PURCHASE_APPROVED → acceso 'prueba' + cuenta creada + correo de bienvenida + entrada con código. SUBSCRIPTION_CANCELLATION → 'cancelada' con acceso hasta el fin de la prueba (19-dic); no recibe aviso de cobro. Tarjeta de la dueña: sin cargos.
- Pendientes nuevos de la dueña en Hotmart: (2) descripción del cuaderno en la oferta post-compra muestra símbolos markdown (#, **); (3) nombre de productora en Hotmart: la dueña lo cambia a "Patricia Valdez Paz" (la cuenta tiene otros ebooks; coincide con el titular legal). Los correos ya dicen que el cobro lo hace Hotmart.
- 2026-12-12: cuaderno v2 (84 págs, con puentes a Mi Refugio) subido a Hotmart por la dueña.
- 2026-12-12: lección de bienvenida de Hotmart corregida por la dueña (código de números + enlace https://delucharamerecer.com/app/entrar).
- 2026-12-12: pendientes de Hotmart CERRADOS por la dueña: nombre de productora = Patricia Valdez Paz; símbolos markdown quitados de la descripción del cuaderno. Próximo paso propuesto: plan de adquisición (/adquisicion).

## Adquisición (2026-12-12)
- ETAPA 0 (0 ventas reales, $0 de presupuesto, cuenta de marca en IG/FB, la dueña NO sale a cámara).
- CANAL PRINCIPAL: orgánico en la cuenta de la marca con Lía como cara (2 carruseles + 1 reel por semana, 20-22 h) + historias diarias para recoger frases VoC + grupos de Facebook (ayudar primero, enlace solo si piden). Destino: landing del cuaderno.
- Postergados a propósito: paid (sin presupuesto, sin prueba social ni píxel) y afiliados (activar tras las primeras ventas; ticket bajo = comisión chica).
- Medición: enlaces con ?origen=ig_bio | fb_pagina | ig_historia | fb_grupo | wa. NUEVO: MedirCheckout copia el origen al checkout de Hotmart como `sck` (probado: ...&sck=ig_bio), así el reporte de ventas de Hotmart dice el canal.
- Materiales en `De Luchar a Merecer/contenido-redes/`: plan 4 semanas, bio/grupos/testimonios, semana-1 y semana-2 listas (4 carruseles PNG 1080x1350 + 2 reels MP4 1080x1920 con voz de Lía y subtítulos sincronizados a las pausas). Fuente regenerable en `_fuente/` (carruseles.js, reels.js, armar-reels.js, tokens-redes.css).
- Próximo: tras la semana 2, leer guardados/compartidos/clics/ventas por sck → armar semanas 3-4; meter los testimonios reales en la landing; completar FICHA-AVATAR con las respuestas de historias.
- 2026-12-12: la dueña aprobó las piezas de las semanas 1-2 tal cual (incluido regalar el audio 1 del Kit en el reel de la semana 2). Empieza a publicar el lunes.
- 2026-12-12: REGISTRADO EN LEVAL MACHINE (equipo de ventas, `C:/Users/patty/Downloads/Equipo de ventas/`, id `de-luchar-a-merecer`). Banco de respuestas: `contenido-redes/respuestas/BANCO.md` (datos verificados de la landing, /reembolsos, /cancelar; formas de pago NO confirmadas). Semanas nuevas del equipo: `contenido-redes/<AAAA-MM-DD>/`. Oráculo: `web/scripts/oraculo/consulta.sql` (solo lectura, probada; las ventas del cuaderno salen del reporte de Hotmart por sck, no de la base). Agentes copiados en `De Luchar a Merecer/.claude/` (original en Equipo de ventas). /equipo-ventas no arma campañas mientras FICHA-AVATAR esté en BORRADOR; /responder y /oraculo sí funcionan. Sin diseñador de láminas con receta para el agente imagen (carruseles.js es propio, con contenido fijo).
- 2026-12-13 — LEVAL MACHINE EN AUTOMÁTICO (paso 1 de 3): el equipo ya puede producir solo las piezas de DLAM. Diseñador de carruseles por receta `contenido-redes/_fuente/laminas.mjs` y armador de reels con la voz de Lía `contenido-redes/_fuente/reel.mjs` (`--pausas` da los tiempos de cada frase). Los dos usan `_fuente/plantillas.cjs`, el mismo look aprobado; carruseles.js, reels.js y armar-reels.js también pasaron a usarlo, con un resultado idéntico (verificado: el HTML es igual byte a byte y el video sale igual cuadro por cuadro). Están registrados en productos.json (herramientas.laminas / armar_reel + lista `voces` con el uso permitido de cada audio; los del Kit pagado solo con su OK). FALTA: (a) que la dueña elija el día y la hora del arranque automático semanal; la tarea NO se creó todavía. (b) Aprobar FICHA-AVATAR.md (sin eso /equipo-ventas no arranca para DLAM). (c) Programar en Meta Business Suite tras su "apruebo". (d) Agente de Tráfico (anuncios en pausa).
- 2026-12-13 — ARRANQUE AUTOMÁTICO CREADO (con OK de la dueña): tarea programada "leval-machine-semana-dlam", cada domingo a las 6 pm (primera: 2026-12-20), guardada en modo Auto. Arma la semana completa y nunca publica ni gasta. Mientras FICHA-AVATAR siga en BORRADOR, solo deja contenido-redes/PENDIENTE-PARA-ARRANCAR.md.
- 2026-12-13 — 2 reels "modo crecer" (voz de Lía, tramos de las etapas 1 y 3) en contenido-redes/crecer-semana-del-14-dic/, APROBADOS por la dueña. Propuestos para martes 15 y jueves 17 a las 9 pm. Aún sin programar.
- 2026-12-13 — Los 2 reels "modo crecer" quedaron PROGRAMADOS en Meta Business Suite (FB+IG) para el martes 15 y el jueves 17 a las 21:00 (hora NY/Bogotá), con el OK de la dueña. Se programaron desde su Chrome con la extensión de Claude.
- 2026-12-13 — FICHA-AVATAR APROBADA por la dueña ("apruebo"); /equipo-ventas ya arranca para DLAM. productos.json: objetivo_actual = CRECER (reels cortos para atraer gente nueva, poca venta). El primer arranque automático es el domingo 20 a las 6 pm.
- 2026-12-14 — Formato "FRASE VERDAD" (inspirado en lo que hace crecer a cuentas del nicho: 1 frase grande + imagen, 1 al día): herramienta contenido-redes/_fuente/frase.mjs (herramientas.frase_reel). 5 reels de prueba en crecer-semana-del-14-dic/3-frases, sin aprobar todavía. Instagram @delucharamerecer: 3 seguidores (2026-12-14).
- 2026-12-14 — 5 reels FRASE VERDAD aprobados y PROGRAMADOS (FB+IG 21:00: 16, 18, 19, 20, 21 dic). La música va dentro del video (frase.mjs usa _fuente/musica/arpegio-suave.wav, original) porque Meta no deja programar en IG reels con música agregada en Business Suite. Revisar vistas por frase ~22 dic y hacer más de la ganadora.

## Panel de la dueña /admin v2 (2026-12-17) — reemplaza a la v1 de abajo
- 7 secciones sobre un mes real con ← → (y flechas del teclado); sección en la URL (?seccion=). Resumen (ganancia real "Facturaste X y te quedaron Y", avisos qué/por qué/qué hacer), Ventas (pruebas, prueba→pago, churn voluntario vs involuntario, ingreso fijo), Clientas (buscar, filtros con conteo, agregar a mano correo+nombre+duración, reenviar acceso, cambiar duración, quitar acceso con confirmación), Uso (activos 7/30, activación, retención D1/D7/D30, recorridos), Canales (lo que deja cada clienta, costo por clienta, 3x, recuperación), Salud (Hotmart, correos, registro de acciones, IA "no aplica", errores web "Sin datos"), Costos (impuestos %, costos fijos, gasto por canal con deshacer).
- Base: migración `20261216_panel_negocio.sql` (comisiones Hotmart guardadas por venta vía wrapper de aplicar_evento_hotmart; ajustes_negocio, gastos_canal, acciones_admin con RLS sin políticas; estados manual/revocada; panel_mes(); admin_clientas(); admin_guardar_*; admin_dar/quitar_acceso solo service role). panel_admin() eliminado.
- Función `admin-acciones` (verify_jwt; revisa es_admin con el token de quien llama antes de usar service role; CORS cerrado). `_shared/plantilla.ts` compartida con avisos-correo.
- Probado: clienta y anónimo bloqueados en todo (RPC y tablas); dueña guarda costos/gastos; dar→entra, quitar→no entra, sin fecha→entra; webhook con comisiones guarda hotmart/neto/origen. Todas las pruebas en transacción revertida (base limpia).
- Verificado: tsc ✓ lint ✓ build ✓ · render 375px → docs/revisiones/admin-<seccion>-375.png (+ admin-resumen-1440.png) · revisor-visual: 31/40 · 15/20 (revisión 5; venía de 27/10). NO alcanza el gate 36/16. Tras la 5ª se corrigieron sus 5 hallazgos (campo rojo tras corregir, lista de gastos al borrar, texto de canales, alturas de KPI, conteo en filtros) sin re-revisar. Veredicto: docs/revisiones/admin-panel-veredicto.md.
- ⚠️ Pendientes: Sentry no instalado (pedir OK de la dueña); conectar cuaderno y kit al webhook de Hotmart (IDs de producto → config_hotmart 'producto_unico:<id>'); "deshacer" tras quitar acceso no existe (hay confirmación). Sugerencia de clientas: música de fondo (no decidido). Tarjeta de opiniones dentro de la app: sin respuesta, no construir.

## Panel de la dueña /admin (2026-12-15)
- Enlace: https://delucharamerecer.com/admin (entra con el código del correo de administradora; tabla `administradoras`).
- Seguridad: puerta en servidor (getUser + es_admin) Y dentro de la base (`panel_admin()` security definer, solo authenticated, revisa es_admin; devuelve solo agregados, nunca correos). Probado: dueña ✓ · clienta → "sin permiso" · anónimo → sin permiso de ejecución y /admin redirige a /app/entrar?ir=admin.
- Migración `20261215_panel_admin.sql`: accesos/pagos con `es_prueba` + `origen` (sck), pagos con `producto`; `correos_prueba`; webhook registra ventas de pago único si existe `config_hotmart` 'producto_unico:<id>'. Las 2 cuentas de prueba previas quedaron marcadas es_prueba.
- Muestra: avisos, 4 números (vs periodo anterior), visitas por día, 2 recorridos, canales, dinero por moneda (bruto antes de comisión Hotmart), suscripciones, salud del dato. 7/30 días.
- Verificado: tsc ✓ lint ✓ build ✓ · render 375px → docs/revisiones/admin-375.png (+ admin-1440.png) · sin revisor (pantalla secundaria interna).
- ⚠️ Pendiente de la dueña: agregar cuaderno y kit al webhook de Hotmart (misma URL y eventos) y pasar sus ID de producto → insertar 'producto_unico:<id>'.
- Nota: paywall_visto se dispara al montar (no por viewport) y se puede llegar al paywall sin pasar por las preguntas; el panel oculta % >100.
- Pendiente sin respuesta: tarjeta de opiniones en la app (paso 5).

## Opiniones reales en la landing (2026-12-15)
- 3 opiniones de clientas del cuaderno (Fabiana P., Yessenia P. con 5★, Juana H.), con permiso confirmado por la dueña para publicar con nombre. Sección "Lo que dicen" antes de la oferta (components/landing-ref/Landing.tsx, const OPINIONES). Literal salvo acentos; en Juana se omitió "esta app" con […].
- Render: docs/revisiones/opiniones-375.png · opiniones-1440.png · tsc ✓ lint ✓ build ✓.
- Aprendizaje: 2 de 3 piden MÚSICA de fondo como complemento → candidata a mejora del kit/bono (no decidido).
