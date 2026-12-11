// "Tu permiso de hoy": una frase en primera persona para repetir en voz alta.
// Sale del mismo mundo que las Tarjetas de Permiso del Kit de Rescate (productos/order-bump):
// soltar, descansar, recibir, ir a mi ritmo, florecer. NUNCA promete dinero ni resultados.
//
// Cómo se elige (es el mecanismo, no un azar): el ánimo que marcó HOY manda; si aún no marcó,
// manda el dolor que contó en su bienvenida. Dentro de ese grupo, la fecha decide, y el elegido
// queda fijo todo el día (se guarda en el registro del día).

import type { AnimoId, DolorId, Respuestas } from '../onboarding/contenido';
import { claveDia } from '../../medidor/contenido';
import type { Datos } from './datos';

export type Tema = 'soltar' | 'descansar' | 'recibir' | 'ritmo' | 'florecer' | 'ponerme';

export type Permiso = { id: string; tema: Tema; frase: string; nota: string };

export const TEMAS: Record<Tema, string> = {
  soltar: 'Permiso para soltar',
  descansar: 'Permiso para descansar',
  recibir: 'Permiso para recibir',
  ritmo: 'Permiso para ir a mi ritmo',
  florecer: 'Permiso para florecer',
  ponerme: 'Permiso para ponerme primero',
};

export const PERMISOS: Permiso[] = [
  // Soltar
  { id: 's1', tema: 'soltar', frase: 'No tengo que cargarlo todo hoy. Soltar un poco no me hace débil: me devuelve la paz.', nota: 'Para cuando sientas que todo depende de ti.' },
  { id: 's2', tema: 'soltar', frase: 'Hoy hago lo que puedo, y lo que puedo es suficiente.', nota: 'Para cuando la lista no se acabe.' },
  { id: 's3', tema: 'soltar', frase: 'No tengo que resolver la vida de todos. Hoy me ocupo de la mía.', nota: 'Para cuando cargues problemas que no son tuyos.' },
  { id: 's4', tema: 'soltar', frase: 'Puedo dejar algo a medias y seguir siendo una buena persona.', nota: 'Para cuando la culpa te diga que no terminaste.' },
  { id: 's5', tema: 'soltar', frase: 'Respiro. Lo que no se resuelve hoy, mañana tendrá su momento.', nota: 'Para cuando la cabeza no pare.' },
  { id: 's6', tema: 'soltar', frase: 'No necesito tenerlo todo bajo control para estar a salvo.', nota: 'Para cuando quieras adelantarte a todo.' },
  // Descansar
  { id: 'd1', tema: 'descansar', frase: 'Descansar sin culpa es parte de merecer. No necesito estar agotada para tener derecho a parar.', nota: 'Para cuando te sientes y aparezca la culpa.' },
  { id: 'd2', tema: 'descansar', frase: 'Mi cansancio no es flojera. Es mi cuerpo pidiéndome que lo cuide.', nota: 'Para cuando te juzgues por estar cansada.' },
  { id: 'd3', tema: 'descansar', frase: 'Me permito parar antes de romperme.', nota: 'Para cuando sigas por pura costumbre.' },
  { id: 'd4', tema: 'descansar', frase: 'Puedo descansar aunque la casa no esté perfecta.', nota: 'Para cuando el desorden te llame.' },
  { id: 'd5', tema: 'descansar', frase: 'Hoy no me gano el descanso: ya lo merezco.', nota: 'Para cuando sientas que primero tienes que cumplir.' },
  { id: 'd6', tema: 'descansar', frase: 'Dormir, sentarme y no hacer nada también es cuidar de mi familia.', nota: 'Para cuando creas que descansar es egoísta.' },
  // Recibir
  { id: 'r1', tema: 'recibir', frase: 'Ya sé dar; hoy practico recibir. Acepto ayuda sin sentirme en deuda.', nota: 'Para cuando estés a punto de decir “no te preocupes”.' },
  { id: 'r2', tema: 'recibir', frase: 'Pedir ayuda no me hace una carga. Me hace humana.', nota: 'Para cuando sientas que molestas.' },
  { id: 'r3', tema: 'recibir', frase: 'Me permito recibir un cumplido sin explicarlo ni devolverlo.', nota: 'Para cuando alguien te diga algo bonito.' },
  { id: 'r4', tema: 'recibir', frase: 'No tengo que poder sola. Hay manos que quieren ayudarme.', nota: 'Para cuando te digas “yo puedo con todo”.' },
  { id: 'r5', tema: 'recibir', frase: 'Merezco el mismo cuidado que les doy a los demás.', nota: 'Para cuando te pongas al final de la fila.' },
  { id: 'r6', tema: 'recibir', frase: 'Abro las manos: la calma también puede llegar a mí.', nota: 'Para cuando creas que lo bueno es para otras.' },
  // Ir a mi ritmo
  { id: 'm1', tema: 'ritmo', frase: 'Ya no vivo a las carreras. Avanzo paso a paso, sin castigarme por el proceso.', nota: 'Para los días en que sientas que vas tarde en todo.' },
  { id: 'm2', tema: 'ritmo', frase: 'Voy despacio, y despacio también se llega.', nota: 'Para cuando te compares con otras.' },
  { id: 'm3', tema: 'ritmo', frase: 'Hoy un paso pequeño cuenta. No necesito hacerlo todo de una vez.', nota: 'Para cuando todo te parezca demasiado.' },
  { id: 'm4', tema: 'ritmo', frase: 'Me trato con la paciencia que le tendría a alguien que amo.', nota: 'Para cuando te hables con dureza.' },
  { id: 'm5', tema: 'ritmo', frase: 'Puedo cambiar de planes sin sentir que fallé.', nota: 'Para cuando el día no salga como pensabas.' },
  // Ponerme primero
  { id: 'p1', tema: 'ponerme', frase: 'Ponerme primero no es egoísmo. Es la única forma de seguir dando sin vaciarme.', nota: 'Para cuando te dé miedo pensar en ti.' },
  { id: 'p2', tema: 'ponerme', frase: 'Puedo decir que no sin dar explicaciones.', nota: 'Para cuando te pidan más de lo que puedes.' },
  { id: 'p3', tema: 'ponerme', frase: 'Mis necesidades también cuentan, aunque nadie las pregunte.', nota: 'Para cuando nadie note lo que haces.' },
  { id: 'p4', tema: 'ponerme', frase: 'Hoy reservo un rato solo para mí, y no lo negocio.', nota: 'Para cuando tu tiempo sea de todos menos tuyo.' },
  { id: 'p5', tema: 'ponerme', frase: 'No tengo que ser la fuerte todo el tiempo. También puedo ser cuidada.', nota: 'Para cuando estés cansada de ser la fuerte.' },
  // Florecer
  { id: 'f1', tema: 'florecer', frase: 'Mi historia no termina en la lucha. También hay un capítulo donde descanso, sano y recibo.', nota: 'Para las noches en que creas que siempre va a ser así.' },
  { id: 'f2', tema: 'florecer', frase: 'No se trata de tenerlo todo, sino de dejar de conformarme con lo que ya no me hace feliz.', nota: 'Para cuando aguantes algo que ya te apaga.' },
  { id: 'f3', tema: 'florecer', frase: 'Hoy me miro con cariño. Estoy haciendo lo mejor que puedo.', nota: 'Para cuando te mires al espejo.' },
  { id: 'f4', tema: 'florecer', frase: 'Me permito disfrutar algo pequeño hoy, sin esperar a que todo esté resuelto.', nota: 'Para cuando la alegría siempre quede para después.' },
  { id: 'f5', tema: 'florecer', frase: 'Soy más que lo que hago por los demás.', nota: 'Para cuando sientas que solo vales si sirves.' },
  { id: 'f6', tema: 'florecer', frase: 'Lo que siembro en mí, aunque sea poco, florece.', nota: 'Para cuando sientas que no avanzas.' },
];

/** Qué temas necesita según cómo llega hoy. */
const POR_ANIMO: Record<AnimoId, Tema[]> = {
  cansada: ['descansar', 'recibir'],
  abrumada: ['soltar', 'ritmo'],
  tranquila: ['florecer', 'ponerme'],
  esperanza: ['florecer', 'recibir'],
};

/** Si aún no marcó cómo llega: el dolor que contó en su bienvenida. */
const POR_DOLOR: Record<DolorId, Tema[]> = {
  poder: ['soltar', 'ponerme'],
  nadie: ['recibir', 'ponerme'],
  molesto: ['recibir'],
  culpa: ['descansar'],
  egoista: ['ponerme'],
  otra: ['soltar', 'descansar', 'florecer'],
};

const PORQUE_ANIMO: Record<AnimoId, string> = {
  cansada: 'Porque hoy llegaste cansada',
  abrumada: 'Porque hoy llegaste abrumada',
  tranquila: 'Para cuidar tu calma de hoy',
  esperanza: 'Para regar tu esperanza de hoy',
};

const PORQUE_DOLOR: Record<DolorId, string> = {
  poder: 'Porque estás cansada de poder con todo',
  nadie: 'Porque mereces que alguien piense en ti',
  molesto: 'Porque pedir ayuda no es molestar',
  culpa: 'Porque descansar no debería darte culpa',
  egoista: 'Porque pensar en ti no es egoísmo',
  otra: 'Escogido para ti',
};

export type Propio = { id: string; texto: string; dia: string };

export type PermisoDeHoy = { id: string; tema: string; frase: string; nota: string; porque: string; propio: boolean };

function numeroDelDia(k: string): number {
  let h = 0;
  for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function buscarPermiso(id: string, propios: Propio[]): PermisoDeHoy | null {
  const p = PERMISOS.find((x) => x.id === id);
  if (p) return { ...p, tema: TEMAS[p.tema], porque: 'Escogido para ti', propio: false };
  const m = propios.find((x) => x.id === id);
  return m ? { id: m.id, tema: 'Mi permiso', frase: m.texto, nota: 'Lo escribiste tú. Es tuyo.', porque: 'Escrito por ti', propio: true } : null;
}

/** El permiso de hoy: el que ya quedó fijo hoy, o el que toca según su ánimo/dolor. */
export function permisoDeHoy(d: Datos, hoy: Date, r: Respuestas | null): PermisoDeHoy {
  const k = claveDia(hoy);
  const reg = d.dias[k];
  const propios = d.propios ?? [];
  const animo = reg?.animo;
  const porque = animo ? PORQUE_ANIMO[animo] : r?.dolor ? PORQUE_DOLOR[r.dolor] : 'Escogido para ti';
  if (reg?.permiso) {
    const fijo = buscarPermiso(reg.permiso, propios);
    if (fijo) return fijo.propio ? fijo : { ...fijo, porque };
  }
  const temas = animo ? POR_ANIMO[animo] : r?.dolor ? POR_DOLOR[r.dolor] : (Object.keys(TEMAS) as Tema[]);
  // No repetir los de los últimos días si hay otros en el grupo.
  const recientes = new Set(Object.values(d.dias).map((x) => x.permiso).filter(Boolean));
  const grupo = PERMISOS.filter((p) => temas.includes(p.tema));
  const nuevos = grupo.filter((p) => !recientes.has(p.id));
  const lista = nuevos.length > 0 ? nuevos : grupo;
  const p = lista[numeroDelDia(k) % lista.length];
  return { ...p, tema: TEMAS[p.tema], porque, propio: false };
}
