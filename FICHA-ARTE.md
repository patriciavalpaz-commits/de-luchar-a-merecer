# FICHA DE DIRECCIÓN DE ARTE — De Luchar a Merecer

## LANDING — CONTRATO NUEVO (2026-12-05, manda sobre lo de abajo SOLO en la landing)
- Referencia: la dueña armó su landing en Lovable (de-luchar-a-merecer.lovable.app) y pidió "TAL CUAL".
  Captura: docs/revisiones/landing-referencia-375.png · tokens 1:1 en components/landing-ref/tokens.css.
- Modo claro · fondo oklch(98.5% .008 80) · texto ciruela oscuro oklch(25% .07 330)
- CTA = CIRUELA oklch(36% .12 330) píldora 56px (cierre: degradé dorado) · dorado oklch(72% .12 75) en
  íconos/palabras clave (texto sobre claro: --l-gold-display 62% / --l-gold-text 50% por contraste AA)
- Secciones alternan crema / lavanda oklch(95% .025 310) / arena oklch(95.5% .015 70); cierre y bono en
  degradé "atardecer" ciruela→terracota · cards blancas radio 24px, chips 16px, sombra ciruela suave
- Tipos: Playfair Display (títulos) · Lato (cuerpo, reemplaza a Montserrat en la landing) · Great Vibes
- Emojis en los chips de ánimo: pedidos por la dueña (excepción explícita)
- Onboarding, paywall y /escuchar siguen con el brand kit de abajo (no se tocaron).

## Referencia del usuario (CONTRATO — ver 16)
- ¿Hay referencia?: SÍ → tablero de marca (logo, Lía, paleta, tipografías, series) + 7 publicaciones de
  Facebook + prompt de la app con hex exactos (crema/marfil/lavanda/ámbar)
- Extracción:
  - Modo: claro · Fondo: #FAF5EE · Superficie: #FFFDF9 · Texto 1º/2º: #231F20 / #5C5157
  - Acento: ámbar dorado (botones del prompt #C88A2B) → oscurecido a #8F5C0E para AA con texto crema
    (el #C88A2B da 2.9:1 con texto claro: no pasa). Ciruela del logo "Merecer" #5B2346 (solo marca).
  - Display: Playfair Display (serif, del tablero) · Body: Montserrat (del tablero) · Firma/detalle: Great Vibes
  - Radio: cards 20px · botones y chips en píldora (series del tablero) · Sombras: sutiles tintadas
  - Bordes: arena #E6D8C3 1px · Textura: luz dorada + lavanda (atardecer) en imágenes y mesh del hero
  - Detalle firma a replicar: "Merecer" en script ciruela con "De Luchar a" en serif; mariposa
- Prohibiciones anti-IA que la referencia levanta: ninguna (la paleta es clara y cálida)

## Personalidad compilada
- 3 adjetivos: cálida, serena, esperanzadora
- spring suave (stiffness 260, damping 30) · duración base 300ms · exclamaciones máx 0/pantalla ·
  celebración nivel bajo (flor que se abre, no confeti) · radio tendencial 20px

## Brand kit final (tokens.css)
- Fondo #FAF5EE · Superficie #FFFDF9 · Hundido #F3EBDF · Texto 1º/2º/3º #231F20 / #5C5157 / #6B5F66
- Acento #8F5C0E (SOLO CTA, palabra que vende y checks) · 2ª nota lavanda #8E7CC3 (solo mesh/ambiente)
- Marca: ciruela #5B2346 (logo "Merecer") · borde arena #E6D8C3
- Semánticos: éxito oliva #4E7A51 · error #A8432F · aviso #8F5C0E
- Display Playfair Display 700 · Body Montserrat 400/500/600 · Escala: display 40 / title 30 / body 16 / label 13
- Radio: 20px cards · 999px botones · Profundidad: base/elevada/hundida + sombra tintada
- Dispositivo ownable: la firma "Merecer" en script + la flor de lavanda que se abre (Muro de Florecimiento)
- Motion: easing [0.16,1,0.3,1] · stagger 70ms · firma: fade-up suave, nada brusco

## Trazabilidad y vetos
- Protocolo A/B/C: landing fiel al tablero (contrato). App (2026-12-03, docs/revisiones/direcciones-abc.html): a la dueña le gustaron las 3 → se combinan como secciones de la nav, 1 protagonista por sección: Hoy = B "La carta de Lía" (carta diaria + termómetro deslizable + dosis + suelta la carga) · Mi ruta = C "La ruta de las 3 R" (mapa de 21 pasos en banda ciruela) · Mi muro = A "El jardín de hoy" (ramitas de lavanda, ninguna se marchita) · Yo. En Hoy (aligerado 2026-12-11): una sola misión arriba (carta de Lía → portada del paso con "paso 9 de 21" y barra de avance → CTA); el termómetro va debajo como bloque secundario. Mi muro y Mi ruta se alcanzan desde la barra de abajo (los atajos duplicados se quitaron).
- RELIEVE (pedido de la dueña 2026-12-03 "que no se vea plana"): estilo táctil en toda la app (docs/revisiones/app-combinada.html). Botón principal = cara en degradé ámbar + canto inferior 4px ámbar profundo #6A430A + brillo interior arriba + sombra cálida; al tocar baja 3px (120ms). Opciones (teclas) elevadas crema con canto arena #D6C3A6; la elegida queda HUNDIDA en ciruela (sombra interior). Tarjetas con sombra en capas + brillo superior. Chips de ícono = "gota" con brillo radial. Nav: píldora activa elevada lavanda. Hundido (sombra interior) = bloqueado/pendiente. Nada de 3D fuera de botones/tarjetas/chips (fondos y textos siguen planos). APROBADO por la dueña 2026-12-03.
- Paleta derivada de: referencia del usuario (tablero + prompt)
- Modo claro DERIVADO por: referencia + avatar cansado (calma, luz de mañana)

## Idioma UI: español latino neutro (tuteo) · Fecha: 2026-12-03 · Aprobada por el usuario: tablero SÍ; tokens NO (mostrar con la landing)

## Mi Medidor de Merecer (bono de bolsillo, 2026-12-07) — /medidor
- Mismo brand kit y relieve de la app. EXCEPCIÓN registrada: el logro MARCADO queda hundido en LAVANDA (no ciruela) con check ámbar, para que el anillo siga siendo el protagonista con varios logros marcados a la vez.
- Fotos de Lía (pedido de la dueña): banda superior lia-respira, avatar lia-esperanza en "Lía te dice", celebración con lia-libre.
- Escala tipográfica de la pantalla Hoy: 40 (número del anillo) · 20 (title S: fecha, frase de nivel, títulos de grupo, título de Lía, "Merecer" en script) · 16 (cuerpo y acciones) · 13 (labels). Nada fuera de esos 4. El anillo es el único foco de la primera vista.
