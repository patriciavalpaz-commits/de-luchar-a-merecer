// Estado de "Mi Refugio" (la app de suscripción). Vive en el celular (localStorage, una clave por
// cuenta) y se sincroniza con su cuenta en Supabase (nube.ts): funciona aun sin conexión.
//
// LOOP (ESTADO.md · Retención): el ánimo de HOY cambia la carta de Lía de MAÑANA; cada día que vuelve
// suma una flor que nunca se marchita; un paso nuevo se abre por día, sin castigo si faltas.

import type { AnimoId, Respuestas } from '../onboarding/contenido';
import { claveDia, sumarDias } from '../../medidor/contenido';
import { PASOS, type Paso } from './pasos';
import type { Propio } from './permisos';

export const CLAVE_REFUGIO = 'dlam:refugio:v1';

export type Registro = {
  animo?: AnimoId;
  /** Número del paso completado ese día. */
  paso?: number;
  /** Hizo "Suelta la carga en 60 segundos". */
  suelta?: boolean;
  /** Id del permiso del día, fijado al decirlo, guardarlo o escribir el suyo. */
  permiso?: string;
  /** Dijo su permiso en voz alta. */
  dicho?: boolean;
};

export type Datos = {
  /** Día en que empezó (clave AAAA-MM-DD). */
  inicio: string;
  /** Paso → día en que lo completó. */
  hechos: Record<number, string>;
  dias: Record<string, Registro>;
  /** Permisos que guardó con el corazón (ids). */
  guardados?: string[];
  /** Permisos escritos por ella. */
  propios?: Propio[];
  /** Cartas a su yo de dentro de 3 meses. */
  cartas?: CartaFutura[];
};

export type CartaFutura = {
  id: string;
  /** Día en que la escribió (AAAA-MM-DD). */
  escrita: string;
  /** Día en que se abre. */
  abre: string;
  texto: string;
  /** Día en que la leyó (ya no está sellada). */
  leida?: string;
};

/** La carta se abre tres meses después (mismo día del mes; si no existe, el último del mes). */
export function fechaDeApertura(hoy: Date): Date {
  const d = new Date(hoy.getFullYear(), hoy.getMonth() + 3, 1);
  const ultimo = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(hoy.getDate(), ultimo));
  return d;
}

export function fechaDeClave(k: string): Date {
  const [a, m, d] = k.split('-').map(Number);
  return new Date(a, m - 1, d);
}

/** La que sigue cerrada esperando su día. */
export function cartaSellada(d: Datos, hoy: Date): CartaFutura | undefined {
  const k = claveDia(hoy);
  return (d.cartas ?? []).find((c) => !c.leida && c.abre > k);
}

/** La que ya llegó y todavía no abre. */
export function cartaQueLlego(d: Datos, hoy: Date): CartaFutura | undefined {
  const k = claveDia(hoy);
  return (d.cartas ?? []).find((c) => !c.leida && c.abre <= k);
}

export function cartasLeidas(d: Datos): CartaFutura[] {
  return (d.cartas ?? []).filter((c) => c.leida).sort((a, b) => (a.escrita < b.escrita ? 1 : -1));
}

export function datosVacios(hoy: Date): Datos {
  return { inicio: claveDia(hoy), hechos: {}, dias: {} };
}

/** La clave local de cada cuenta: dos personas en el mismo celular no se mezclan. */
export function claveDe(userId: string) {
  return `${CLAVE_REFUGIO}:${userId}`;
}

export function normalizar(d: Partial<Datos> | null | undefined, hoy: Date): Datos {
  return {
    inicio: typeof d?.inicio === 'string' ? d.inicio : claveDia(hoy),
    hechos: d?.hechos && typeof d.hechos === 'object' ? d.hechos : {},
    dias: d?.dias && typeof d.dias === 'object' ? d.dias : {},
    guardados: Array.isArray(d?.guardados) ? d.guardados.filter((x) => typeof x === 'string') : [],
    propios: Array.isArray(d?.propios)
      ? d.propios.filter((x): x is Propio => !!x && typeof x.id === 'string' && typeof x.texto === 'string')
      : [],
    cartas: Array.isArray(d?.cartas)
      ? d.cartas.filter(
          (x): x is CartaFutura =>
            !!x && typeof x.id === 'string' && typeof x.texto === 'string' && typeof x.escrita === 'string' && typeof x.abre === 'string',
        )
      : [],
  };
}

export function leerDatos(hoy: Date, clave: string): Datos {
  try {
    const crudo = window.localStorage.getItem(clave);
    if (!crudo) return datosVacios(hoy);
    return normalizar(JSON.parse(crudo) as Partial<Datos>, hoy);
  } catch {
    // Datos dañados o almacenamiento bloqueado: se empieza de cero sin romper la pantalla.
    return datosVacios(hoy);
  }
}

/** Devuelve false si el celular no dejó guardar (ventana privada, sin espacio). */
export function guardarDatos(d: Datos, clave: string): boolean {
  try {
    window.localStorage.setItem(clave, JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
}

/**
 * Junta lo del celular con lo de la cuenta (p. ej. usó la app sin conexión o en otro celular).
 * Nada se pierde: el inicio más antiguo, todos los pasos hechos (con su primera fecha) y, por día,
 * lo registrado en cualquiera de los dos.
 */
export function mezclarDatos(a: Datos, b: Datos): Datos {
  const hechos: Record<number, string> = { ...b.hechos };
  for (const [n, dia] of Object.entries(a.hechos)) {
    const k = Number(n);
    hechos[k] = hechos[k] && hechos[k] < dia ? hechos[k] : dia;
  }
  const dias: Record<string, Registro> = { ...b.dias };
  for (const [k, r] of Object.entries(a.dias)) dias[k] = { ...dias[k], ...r };
  const guardados = [...new Set([...(b.guardados ?? []), ...(a.guardados ?? [])])];
  const propios = [...(b.propios ?? [])];
  for (const p of a.propios ?? []) if (!propios.some((x) => x.id === p.id)) propios.push(p);
  // Cartas: ninguna se pierde; si se leyó en cualquiera de los dos lados, queda leída.
  const cartas = [...(b.cartas ?? [])];
  for (const c of a.cartas ?? []) {
    const i = cartas.findIndex((x) => x.id === c.id);
    if (i === -1) cartas.push(c);
    else cartas[i] = { ...cartas[i], ...c, leida: cartas[i].leida ?? c.leida };
  }
  return { inicio: a.inicio < b.inicio ? a.inicio : b.inicio, hechos, dias, guardados, propios, cartas };
}

export const ETAPAS: { id: 1 | 2 | 3; nombre: string; rango: string; desde: number; hasta: number }[] = [
  { id: 1, nombre: 'Reconocer', rango: 'pasos 1 al 7', desde: 1, hasta: 7 },
  { id: 2, nombre: 'Recuperarte', rango: 'pasos 8 al 14', desde: 8, hasta: 14 },
  { id: 3, nombre: 'Recibir', rango: 'pasos 15 al 21', desde: 15, hasta: 21 },
];

export function pasoPorNumero(n: number): Paso | undefined {
  return PASOS.find((p) => p.n === n);
}

/** El siguiente paso sin hacer (o null si terminó los 21). */
export function siguientePaso(d: Datos): Paso | null {
  return PASOS.find((p) => !d.hechos[p.n]) ?? null;
}

/** Un paso nuevo por día: si hoy ya hizo uno, el siguiente se abre mañana. */
export function pasoDeHoy(d: Datos, hoy: Date): { paso: Paso | null; hechoHoy: Paso | null } {
  const k = claveDia(hoy);
  const nHoy = d.dias[k]?.paso;
  const hechoHoy = nHoy ? (pasoPorNumero(nHoy) ?? null) : null;
  return { paso: hechoHoy ? null : siguientePaso(d), hechoHoy };
}

export function cuantosHechos(d: Datos): number {
  return Object.keys(d.hechos).length;
}

/** Un día cuenta como flor si volvió e hizo algo: contó cómo estaba, hizo su paso, soltó la carga o dijo su permiso. */
export function esFlor(r: Registro | undefined): boolean {
  return !!r && (!!r.animo || !!r.paso || !!r.suelta || !!r.dicho);
}

export function flores(d: Datos): number {
  return Object.values(d.dias).filter(esFlor).length;
}

/** Minutos que fueron solo para ella: los de cada paso + 1 por cada "suelta la carga". */
export function minutosParaTi(d: Datos): number {
  let total = 0;
  for (const r of Object.values(d.dias)) {
    if (r.paso) total += pasoPorNumero(r.paso)?.min ?? 0;
    if (r.suelta) total += 1;
  }
  return total;
}

/** El último ánimo registrado ANTES de hoy (o el de la bienvenida si es su primer día). */
function animoDeAntes(d: Datos, hoy: Date, r: Respuestas | null): { animo: AnimoId | null; diasAtras: number } {
  for (let i = 1; i <= 30; i++) {
    const a = d.dias[claveDia(sumarDias(hoy, -i))]?.animo;
    if (a) return { animo: a, diasAtras: i };
  }
  return { animo: r?.animo ?? null, diasAtras: 0 };
}

// La carta dice POR QUÉ hoy (lo que contó antes); el paso y el botón ya dicen cuánto dura.
const ABRE: Record<AnimoId, { cuerpo: string; resalta: string }> = {
  cansada: { cuerpo: 'me contaste que estabas cansada. Hoy no te voy a pedir más que', resalta: 'un rato para descansar de verdad' },
  abrumada: { cuerpo: 'me contaste que todo te pesaba. Hoy vamos despacio,', resalta: 'una sola cosa a la vez' },
  tranquila: { cuerpo: 'llegaste en calma. Hoy vamos a', resalta: 'cuidar esa calma' },
  esperanza: { cuerpo: 'me contaste que tenías esperanza. Hoy', resalta: 'la regamos juntas' },
};

const CUANDO = (diasAtras: number) =>
  diasAtras === 1 ? 'Ayer' : diasAtras === 0 ? 'En tu bienvenida' : `Hace ${diasAtras} días`;

/**
 * La carta de Lía de hoy: depende de lo que contó ANTES (no de lo que marque ahora),
 * de si volvió tras días sin entrar y de si ya hizo su paso.
 */
export function cartaDeHoy(
  d: Datos,
  hoy: Date,
  r: Respuestas | null,
): { cuerpo: string; resalta: string; cierre: string } {
  const { paso, hechoHoy } = pasoDeHoy(d, hoy);
  if (hechoHoy) {
    return {
      cuerpo: 'Ya hiciste tu paso de hoy. Lo demás puede esperar. Llévate esto:',
      resalta: hechoHoy.frase.replace(/[.!]+$/, ''),
      cierre: '',
    };
  }
  if (!paso) {
    return {
      cuerpo: 'Terminaste los 21 pasos. Ya no sobrevives: ahora recibes. Puedes volver a cualquier paso cuando lo necesites,',
      resalta: 'tu camino sigue siendo tuyo',
      cierre: '',
    };
  }
  const { animo, diasAtras } = animoDeAntes(d, hoy, r);
  const ultimoDia = Object.keys(d.dias).filter((k) => esFlor(d.dias[k])).sort().pop();
  const volvio = ultimoDia && ultimoDia < claveDia(sumarDias(hoy, -2));
  if (volvio) {
    return {
      cuerpo: 'Qué bueno verte. No perdiste nada: tu camino te esperó',
      resalta: 'tal como lo dejaste',
      cierre: '',
    };
  }
  if (animo) {
    return {
      cuerpo: `${CUANDO(diasAtras)} ${ABRE[animo].cuerpo}`,
      resalta: ABRE[animo].resalta,
      cierre: '',
    };
  }
  return {
    cuerpo: 'Bienvenida a tu refugio. Aquí',
    resalta: 'nadie te pide más',
    cierre: '',
  };
}
