// Mi Medidor de Merecer — contenido y reglas (bono de bolsillo del cuaderno).
// Los logros siguen las 3 R del método: me cuidé (Recuperarte), solté (Reconocer lo que no
// te toca) y recibí (Recibir). Todo se guarda en el celular; no hay cuenta ni servidor.

export const CLAVE_MEDIDOR = 'dlam:medidor:v1';
/** Con 5 logros el medidor se llena: pocos, para que llenarlo sea posible un día cansado. */
export const CLAVE_PRESENTACION = 'dlam:medidor:presentacion:v1';
export const META_DIARIA = 5;
export const LARGO_MAXIMO_LOGRO = 60;

export type GrupoId = 'cuide' | 'solte' | 'recibi' | 'propios';

export type Logro = {
  id: string;
  texto: string;
  /** Cómo lo recuerda Lía al día siguiente: "Ayer {ayer}." */
  ayer: string;
  grupo: GrupoId;
};

export const GRUPOS: { id: Exclude<GrupoId, 'propios'>; titulo: string; sub: string }[] = [
  { id: 'cuide', titulo: 'Me cuidé', sub: 'Lo básico también cuenta' },
  { id: 'solte', titulo: 'Solté', sub: 'Lo que no te tocaba cargar' },
  { id: 'recibi', titulo: 'Recibí', sub: 'Dejarte cuidar también es avanzar' },
];

export const LOGROS: Logro[] = [
  { id: 'agua', texto: 'Tomé agua durante el día', ayer: 'te acordaste de tomar agua', grupo: 'cuide' },
  { id: 'comi', texto: 'Comí sentada, sin prisa', ayer: 'comiste sentada, sin prisa', grupo: 'cuide' },
  { id: 'descanse', texto: 'Descansé sin pedir permiso', ayer: 'descansaste sin pedir permiso', grupo: 'cuide' },
  { id: 'dormi', texto: 'Me acosté un poco más temprano', ayer: 'te acostaste un poco más temprano', grupo: 'cuide' },
  { id: 'movi', texto: 'Estiré o moví mi cuerpo', ayer: 'le diste un rato de movimiento a tu cuerpo', grupo: 'cuide' },
  { id: 'no', texto: 'Dije que no sin dar mil explicaciones', ayer: 'dijiste que no sin dar mil explicaciones', grupo: 'solte' },
  { id: 'pedi', texto: 'Pedí ayuda', ayer: 'pediste ayuda', grupo: 'solte' },
  { id: 'nomeTocaba', texto: 'No cargué con algo que no me tocaba', ayer: 'no cargaste con algo que no te tocaba', grupo: 'solte' },
  { id: 'pendiente', texto: 'Dejé algo pendiente y estuvo bien', ayer: 'dejaste algo pendiente y el mundo siguió', grupo: 'solte' },
  { id: 'preocupacion', texto: 'Escribí o conté lo que me preocupa', ayer: 'sacaste de adentro lo que te preocupaba', grupo: 'solte' },
  { id: 'cumplido', texto: 'Acepté un cumplido sin minimizarlo', ayer: 'aceptaste un cumplido sin minimizarlo', grupo: 'recibi' },
  { id: 'rato', texto: 'Me di un rato solo para mí', ayer: 'te diste un rato solo para ti', grupo: 'recibi' },
  { id: 'ayuda', texto: 'Dejé que alguien me ayudara', ayer: 'dejaste que alguien te ayudara', grupo: 'recibi' },
  { id: 'carino', texto: 'Me hablé con cariño', ayer: 'te hablaste con cariño', grupo: 'recibi' },
  { id: 'gracias', texto: 'Agradecí algo bueno de hoy', ayer: 'encontraste algo bueno que agradecer', grupo: 'recibi' },
];

/* ── Datos guardados ─────────────────────────────────────────────── */

/** `oculto`: lo quitó de su lista, pero sigue contando en los días en que lo marcó. */
export type Propio = { id: string; texto: string; oculto?: boolean };
export type Datos = {
  /** Día (AAAA-MM-DD, hora local) → ids de los logros marcados ese día. */
  dias: Record<string, string[]>;
  /** Logros escritos por ella: quedan disponibles para los días siguientes. */
  propios: Propio[];
  /** Días en que ya se celebró el medidor lleno (para no repetir la celebración). */
  celebrados?: string[];
};

export const DATOS_VACIOS: Datos = { dias: {}, propios: [] };

export function logroPorId(id: string, propios: Propio[]): Logro | null {
  const fijo = LOGROS.find((l) => l.id === id);
  if (fijo) return fijo;
  const p = propios.find((x) => x.id === id);
  if (!p) return null;
  return { id: p.id, texto: p.texto, ayer: `lograste esto: «${p.texto}»`, grupo: 'propios' };
}

/* ── Fechas (siempre en la hora del celular) ─────────────────────── */

export function claveDia(d: Date): string {
  const a = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${a}-${m}-${dia}`;
}

export function sumarDias(d: Date, n: number): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  r.setDate(r.getDate() + n);
  return r;
}

/** Lunes de la semana de `d`. */
export function inicioSemana(d: Date): Date {
  const dia = (d.getDay() + 6) % 7; // lunes = 0
  return sumarDias(d, -dia);
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const DIAS_CORTOS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** "lunes 7 de dic" */
export function fechaLarga(d: Date): string {
  return `${DIAS_LARGOS[d.getDay()]} ${d.getDate()} de ${MESES_LARGOS[d.getMonth()]}`;
}

/** "1 – 7 dic 2026" o "29 dic – 4 ene 2027" */
export function rangoSemana(lunes: Date): string {
  const domingo = sumarDias(lunes, 6);
  const mismoMes = lunes.getMonth() === domingo.getMonth();
  const inicio = mismoMes ? `${lunes.getDate()}` : `${lunes.getDate()} ${MESES[lunes.getMonth()]}`;
  return `${inicio} – ${domingo.getDate()} ${MESES[domingo.getMonth()]} ${domingo.getFullYear()}`;
}

/** Días seguidos (terminando hoy, o ayer si hoy aún no marca nada) con al menos un logro. */
export function diasSeguidos(dias: Datos['dias'], hoy: Date): number {
  let d = (dias[claveDia(hoy)]?.length ?? 0) > 0 ? hoy : sumarDias(hoy, -1);
  let n = 0;
  while ((dias[claveDia(d)]?.length ?? 0) > 0) {
    n += 1;
    d = sumarDias(d, -1);
  }
  return n;
}

/* ── Lo que dice Lía ─────────────────────────────────────────────── */

/** El mensaje de arriba cambia según lo que marcó AYER (lo de hoy cambia lo de mañana). */
export function mensajeDelDia(datos: Datos, hoy: Date): { titulo: string; texto: string; logroId?: string } {
  const ayer = datos.dias[claveDia(sumarDias(hoy, -1))] ?? [];
  const algunaVez = Object.values(datos.dias).some((ids) => ids.length > 0);
  if (ayer.length > 0) {
    // Elige el logro de ayer según el día, para que no se repita siempre el mismo.
    const id = ayer[hoy.getDate() % ayer.length];
    const logro = logroPorId(id, datos.propios);
    if (logro) {
      return {
        titulo: ayer.length >= META_DIARIA ? 'Ayer llenaste tu medidor' : `Ayer sumaste ${ayer.length} ${ayer.length === 1 ? 'logro' : 'logros'}`,
        texto: `${logro.ayer.charAt(0).toUpperCase()}${logro.ayer.slice(1)}. ¿Te animas a repetirlo hoy?`,
        logroId: logro.id,
      };
    }
  }
  if (algunaVez) {
    return {
      titulo: 'Hoy empezamos suave',
      texto: 'Ayer descansaste del medidor, y también está bien. Empieza con un logro pequeño.',
    };
  }
  return {
    titulo: 'Hola, soy Lía',
    texto: 'Aquí no se mide cuánto hiciste por los demás, sino lo que hiciste por ti. Marca lo que lograste hoy.',
  };
}

/** La frase del centro del medidor según cuánto lleva hoy. */
export function frasePorNivel(n: number): string {
  if (n <= 0) return 'Empieza con uno pequeño';
  if (n === 1) return 'Ya diste el primer paso';
  if (n < META_DIARIA - 1) return 'Vas floreciendo';
  if (n < META_DIARIA) return 'Te falta uno para llenarlo';
  return 'Hoy mereciste';
}
