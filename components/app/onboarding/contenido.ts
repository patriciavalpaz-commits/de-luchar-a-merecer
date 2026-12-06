// Contenido de la bienvenida de la app. Cada pregunta ecoa un campo de FICHA-AVATAR.md:
// dolor → "Dolores que no la dejan dormir" · intentos → objeción #2/#3 · ánimo → el Termómetro
// (mecanismo) · momento → pregunta de anclaje (hora del recordatorio).

export type DolorId = 'poder' | 'nadie' | 'molesto' | 'culpa' | 'egoista' | 'otra';
export type IntentoId = 'exigian' | 'volvi' | 'primera';
export type AnimoId = 'tranquila' | 'cansada' | 'abrumada' | 'esperanza';
export type MomentoId = 'despertar' | 'tarde' | 'noche' | 'nose';

export type Respuestas = {
  nombre: string;
  dolor: DolorId | null;
  dolorPropio: string;
  intento: IntentoId | null;
  animo: AnimoId | null;
  momento: MomentoId | null;
  practicaHecha: boolean;
};

export const RESPUESTAS_VACIAS: Respuestas = {
  nombre: '',
  dolor: null,
  dolorPropio: '',
  intento: null,
  animo: null,
  momento: null,
  practicaHecha: false,
};

export const DOLORES: { id: DolorId; texto: string }[] = [
  { id: 'poder', texto: 'Estoy cansada de ser la fuerte y poder con todo' },
  { id: 'molesto', texto: 'Si pido ayuda, siento que molesto' },
  { id: 'culpa', texto: 'Cuando por fin descanso, me siento culpable' },
  { id: 'egoista', texto: 'Me da miedo ser egoísta si me pongo primero' },
  { id: 'otra', texto: 'Otra cosa (escríbela tú)' },
];

export const INTENTOS: { id: IntentoId; texto: string }[] = [
  { id: 'exigian', texto: 'Las dejé porque me pedían demasiado' },
  { id: 'volvi', texto: 'Me ayudaron un tiempo y volví a lo mismo' },
  { id: 'primera', texto: 'Es la primera vez que busco algo así' },
];

export const ANIMOS: { id: AnimoId; texto: string }[] = [
  { id: 'tranquila', texto: 'Tranquila' },
  { id: 'cansada', texto: 'Cansada' },
  { id: 'abrumada', texto: 'Abrumada' },
  { id: 'esperanza', texto: 'Con esperanza' },
];

export const MOMENTOS: { id: MomentoId; texto: string; corto: string }[] = [
  { id: 'despertar', texto: 'Al despertar, antes de que empiece todo', corto: 'al despertar' },
  { id: 'tarde', texto: 'A media tarde, en una pausa', corto: 'a media tarde' },
  { id: 'noche', texto: 'De noche, cuando todos duermen', corto: 'de noche' },
  { id: 'nose', texto: 'Todavía no sé: cuando pueda', corto: 'cuando puedas' },
];

/* Pantalla de reconocimiento: patrón → quitar la culpa con la causa real → mecanismo (50 · A5). */
const PATRON: Record<DolorId, string> = {
  poder: 'Decir «yo puedo» cuando ya no puedes, y sentir que si no lo haces tú nadie lo hace, no es fortaleza de más: es costumbre.',
  nadie: 'Hacerlo todo tú para que no se caiga nada no es control: es que nadie te enseñó a soltar.',
  molesto: 'Sentir que molestas cuando pides algo no es timidez: aprendiste que tu valor está en dar.',
  culpa: 'La culpa al descansar no es pereza: es que te enseñaron que el descanso se gana.',
  egoista: 'Ese miedo a ser egoísta no habla de ti: habla de lo que te enseñaron sobre ser buena.',
  otra: 'Lo que cargas tiene nombre, y ponérselo ya es empezar a soltarlo.',
};

const CAUSA: Record<IntentoId, string> = {
  exigian: 'Y si dejaste otras cosas, no fue falta de voluntad: te pedían más esfuerzo justo cuando ya no tenías.',
  volvi: 'Y si volviste a lo mismo, no fue fracaso: casi todo te pide cambiar de golpe, y la vida no se detiene.',
  primera: 'Y que sea la primera vez que buscas algo para ti ya dice mucho de lo valiente que eres.',
};

export const MECANISMO =
  'Aquí es al revés: las 3 R de Lía (reconocer, recuperarte, recibir), de 1 a 3 minutos al día. Y si un día no puedes, no pierdes nada.';

export function reconocimiento(r: Respuestas) {
  const dolor = r.dolor ?? 'poder';
  const intento = r.intento ?? 'primera';
  return { patron: PATRON[dolor], causa: CAUSA[intento], mecanismo: MECANISMO };
}

/* Lo que Lía le dice antes de la primera práctica, según cómo llega hoy. */
export const INTRO_PRACTICA: Record<AnimoId, string> = {
  tranquila: 'Qué bueno que llegas en calma. Vamos a guardarla: tres respiraciones lentas.',
  cansada: 'Cansada no es floja. No te voy a pedir más: solo tres respiraciones lentas.',
  abrumada: 'Cuando todo pesa, el cuerpo va primero. Tres respiraciones lentas, nada más.',
  esperanza: 'Esa esperanza merece un momento tuyo. Tres respiraciones lentas para empezar.',
};

export function nombreVisible(r: Respuestas) {
  const n = r.nombre.trim();
  return n.length > 0 ? n : 'tú';
}

export function animoTexto(id: AnimoId | null) {
  return ANIMOS.find((a) => a.id === id)?.texto.toLowerCase() ?? 'como llegas';
}

export function momentoCorto(id: MomentoId | null) {
  return MOMENTOS.find((m) => m.id === id)?.corto ?? 'cuando puedas';
}

/* Las respuestas viven en el celular (localStorage) hasta que haya cuenta. */
export const CLAVE_BIENVENIDA = 'dlam:bienvenida:v1';

export function leerRespuestas(): Respuestas | null {
  try {
    const crudo = window.localStorage.getItem(CLAVE_BIENVENIDA);
    if (!crudo) return null;
    const g = JSON.parse(crudo) as { r?: Partial<Respuestas> };
    return g.r ? { ...RESPUESTAS_VACIAS, ...g.r } : null;
  } catch {
    // Almacenamiento bloqueado o datos dañados: la pantalla usa su versión sin personalizar.
    return null;
  }
}
