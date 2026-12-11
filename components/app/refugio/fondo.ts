// Fondo de pantalla del permiso de hoy: una imagen 1080×2340 (proporción de celular moderno)
// dibujada en el propio celular con canvas — no pasa por ningún servidor.
// La parte de arriba queda libre para el reloj de la pantalla de bloqueo; la frase va en el
// tercio central y la firma abajo, sobre la barra de inicio. Colores y fuentes salen de los
// tokens de la app (nunca hex aquí).

export const ANCHO = 1080;
export const ALTO = 2340;

/** Lee un token de color ya resuelto por el navegador (rgb/oklab), apto para canvas. */
function color(token: string, alfa = 1): string {
  const el = document.createElement('span');
  el.style.color = `var(${token})`;
  el.style.display = 'none';
  document.body.appendChild(el);
  const c = getComputedStyle(el).color;
  el.remove();
  const m = c.match(/[\d.]+/g);
  if (!m || m.length < 3) return c;
  return `rgba(${m[0]}, ${m[1]}, ${m[2]}, ${alfa})`;
}

/** Nombre real de la familia (next/font le pone un nombre propio) a partir del token. */
function familia(token: string): string {
  const el = document.createElement('span');
  el.style.fontFamily = `var(${token})`;
  el.style.display = 'none';
  document.body.appendChild(el);
  const f = getComputedStyle(el).fontFamily;
  el.remove();
  return f;
}

function partirEnLineas(ctx: CanvasRenderingContext2D, texto: string, ancho: number): string[] {
  const palabras = texto.split(/\s+/);
  const lineas: string[] = [];
  let actual = '';
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (ctx.measureText(prueba).width > ancho && actual) {
      lineas.push(actual);
      actual = p;
    } else {
      actual = prueba;
    }
  }
  if (actual) lineas.push(actual);
  return lineas;
}

/** Ramita de lavanda (misma geometría que el componente Lavanda, viewBox 20×60). */
const BOTONES = [
  { cx: 10, cy: 4, rx: 2.6, ry: 3.6, rot: 0, claro: false },
  { cx: 7, cy: 10, rx: 2.8, ry: 3.8, rot: -18, claro: false },
  { cx: 13, cy: 10, rx: 2.8, ry: 3.8, rot: 18, claro: true },
  { cx: 7, cy: 17, rx: 2.8, ry: 3.8, rot: -18, claro: true },
  { cx: 13, cy: 17, rx: 2.8, ry: 3.8, rot: 18, claro: false },
  { cx: 7.5, cy: 24, rx: 2.4, ry: 3.4, rot: -18, claro: false },
  { cx: 12.5, cy: 24, rx: 2.4, ry: 3.4, rot: 18, claro: true },
];

function ramita(ctx: CanvasRenderingContext2D, x: number, y: number, escala: number, inclinacion: number, alfa: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((inclinacion * Math.PI) / 180);
  ctx.scale(escala, escala);
  ctx.globalAlpha = alfa;
  ctx.strokeStyle = color('--olive');
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(10, 60);
  ctx.bezierCurveTo(10, 44, 10, 30, 10, 14);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(10, 46);
  ctx.bezierCurveTo(6, 42, 4, 40, 3, 36);
  ctx.stroke();
  const lav = color('--lav');
  const lavClaro = color('--lav', 0.6);
  for (const b of BOTONES) {
    ctx.fillStyle = b.claro ? lavClaro : lav;
    ctx.beginPath();
    ctx.ellipse(b.cx, b.cy, b.rx, b.ry, (b.rot * Math.PI) / 180, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export type DatosFondo = { tema: string; frase: string; nombre: string };

export async function generarFondo({ tema, frase, nombre }: DatosFondo): Promise<Blob> {
  const display = familia('--font-display');
  const cuerpo = familia('--font-body');
  const firma = familia('--font-script');
  await Promise.all([
    document.fonts.load(`600 80px ${display}`),
    document.fonts.load(`600 34px ${cuerpo}`),
    document.fonts.load(`500 28px ${cuerpo}`),
    document.fonts.load(`72px ${firma}`),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = ANCHO;
  canvas.height = ALTO;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('sin canvas');

  // Fondo: atardecer arriba → crema → lavanda abajo
  const fondo = ctx.createLinearGradient(0, 0, 0, ALTO);
  fondo.addColorStop(0, color('--sunset'));
  fondo.addColorStop(0.38, color('--surface'));
  fondo.addColorStop(0.72, color('--surface'));
  fondo.addColorStop(1, color('--lav-deep'));
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  // Luz cálida detrás de la frase
  const centroY = 1380;
  const luz = ctx.createRadialGradient(ANCHO / 2, centroY, 0, ANCHO / 2, centroY, 760);
  luz.addColorStop(0, color('--sunset', 0.55));
  luz.addColorStop(1, color('--sunset', 0));
  ctx.fillStyle = luz;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  // Medir el bloque de texto para centrarlo en el tercio central (el reloj vive arriba)
  ctx.font = `600 80px ${display}`;
  const lineas = partirEnLineas(ctx, `“${frase}”`, 860);
  const altoLinea = 108;
  const altoBloque = 60 + 48 + lineas.length * altoLinea + 56 + 4 + (nombre ? 120 : 0);
  let y = centroY - altoBloque / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  // Tema
  ctx.font = `600 34px ${cuerpo}`;
  ctx.letterSpacing = '6px';
  ctx.fillStyle = color('--brand-plum');
  ctx.fillText(tema.toUpperCase(), ANCHO / 2, y);
  ctx.letterSpacing = '0px';
  y += 60 + 48;

  // Frase
  ctx.font = `600 80px ${display}`;
  ctx.fillStyle = color('--text-primary');
  for (const l of lineas) {
    ctx.fillText(l, ANCHO / 2, y);
    y += altoLinea;
  }
  y += 56;

  // Hilo dorado
  const hilo = ctx.createLinearGradient(ANCHO / 2 - 160, 0, ANCHO / 2 + 160, 0);
  hilo.addColorStop(0, color('--accent', 0));
  hilo.addColorStop(0.5, color('--accent'));
  hilo.addColorStop(1, color('--accent', 0));
  ctx.fillStyle = hilo;
  ctx.fillRect(ANCHO / 2 - 160, y, 320, 4);
  y += 4;

  // Para ella, en letra de Lía
  if (nombre) {
    ctx.font = `72px ${firma}`;
    ctx.fillStyle = color('--brand-plum');
    ctx.fillText(`para ${nombre}`, ANCHO / 2, y + 36);
  }

  // Ramitas en las esquinas de abajo
  // Ramitas en las esquinas de abajo, por encima de la firma (base de cada una ≈ ALTO - 300)
  ramita(ctx, 60, ALTO - 750, 7.5, -8, 0.75);
  ramita(ctx, 170, ALTO - 630, 5.5, 8, 0.5);
  ramita(ctx, ANCHO - 190, ALTO - 690, 6.5, 10, 0.65);

  // Firma
  ctx.font = `500 28px ${cuerpo}`;
  ctx.letterSpacing = '5px';
  ctx.fillStyle = color('--text-tertiary');
  ctx.fillText('MI REFUGIO · DE LUCHAR A MERECER', ANCHO / 2, ALTO - 190);
  ctx.letterSpacing = '0px';

  return new Promise((resolver, fallar) =>
    canvas.toBlob((b) => (b ? resolver(b) : fallar(new Error('sin imagen'))), 'image/png'),
  );
}

export type ResultadoGuardar = 'compartido' | 'descargado' | 'cancelado';

/** En el celular abre "Guardar imagen" del sistema; en computadora la descarga. */
export async function guardarFondo(blob: Blob): Promise<ResultadoGuardar> {
  const archivo = new File([blob], 'mi-permiso-de-hoy.png', { type: 'image/png' });
  const tactil = window.matchMedia('(pointer: coarse)').matches;
  if (tactil && typeof navigator.canShare === 'function' && navigator.canShare({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo] });
      return 'compartido';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelado';
      // Si compartir falla por otra razón, se descarga.
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = archivo.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'descargado';
}
