// Forma de los datos que devuelve panel_mes() y admin_clientas(), y los cálculos de negocio del
// panel (40-UNIT-ECONOMICS). Regla: si falta un dato, el resultado es null → la UI dice "Sin datos".

export type Paso = { clave: string; embudo: 'cuaderno' | 'app'; actual: number; anterior: number };
export type Canal = { canal: string; visitas: number; checkouts: number; ventas: number; clientas: number; neto: number | null; sin_neto: number; gasto: number | null };
export type Ganancia = { moneda: string; facturado: number | null; hotmart: number | null; afiliados: number | null; neto: number | null };

export type ErroresWeb = {
  total: number;
  distintos: number;
  ultimos_7d: number;
  recientes: { fecha: string; donde: 'navegador' | 'pagina' | 'servidor'; mensaje: string; ruta: string | null; veces: number }[];
};

export type DatosPanel = {
  mes: string;
  zona: string;
  generado: string;
  mes_en_curso: boolean;
  hay_meses_antes: boolean;
  dinero: {
    por_moneda: { moneda: string; ventas: number; bruto: number; reembolsos: number; reembolsado: number }[];
    por_producto: { producto: string; ventas: number; reembolsos: number }[];
    ganancia: Ganancia[];
    reembolsado_neto: { moneda: string; monto: number }[];
    ventas_sin_comision: number;
    impuestos_pct: number | null;
    costos_fijos_usd: number | null;
    gasto_canales_usd: number | null;
    ventas_antes: number;
    neto_antes: number | null;
    meses: { mes: string; ventas: number; neto: number | null }[];
  };
  suscripciones: {
    activas_mensual: number;
    activas_anual: number;
    en_prueba: number;
    pago_atrasado: number;
    canceladas_con_acceso: number;
    manuales: number;
    pruebas_iniciadas: number;
    pruebas_iniciadas_antes: number;
    pruebas_a_pago: number;
    pruebas_terminadas: number;
    cancelo_voluntario: number;
    cancelo_voluntario_antes: number;
    pago_fallido: number;
    pago_fallido_antes: number;
    reembolsos: number;
  };
  usuarias: {
    con_cuenta: number;
    nuevas: number;
    activadas: number;
    activas_7d: number;
    activas_30d: number;
    pasos_mes: number;
    visitas_refugio_mes: number;
    retencion: { dia: number; base: number; volvieron: number }[];
  };
  embudo: Paso[];
  canales: Canal[];
  ltv: { clientas_que_pagaron: number; neto_total: number | null; moneda: string | null; ventas_sin_comision: number };
  serie: { dia: string; visitas: number; ventas: number }[];
  salud: {
    ultimo_evento: string | null;
    sesiones: number;
    sesiones_sin_canal: number;
    ultimo_aviso_hotmart: string | null;
    hotmart_errores_7d: number;
    hotmart_rechazados_7d: number;
    hotmart_errores_recientes: { fecha: string; tipo: string | null; resultado: string; detalle: string | null }[];
    productos_unicos_conectados: number;
    correos_mes: number;
    acciones_recientes: { fecha: string; accion: string; email: string | null; detalle: string | null }[];
  };
  ajustes: Partial<Record<ClaveAjuste, number>>;
  /** Registro propio de errores de la web; null si no se pudo leer. */
  errores_web?: ErroresWeb | null;
  precios_lista_usd: { mensual: number; anual: number };
};

export type ClaveAjuste = 'impuestos_pct' | 'costo_vercel' | 'costo_supabase' | 'costo_resend' | 'costo_dominio' | 'costo_otros';

export type Clienta = {
  email: string;
  nombre: string | null;
  estado: string;
  plan: string | null;
  origen: string | null;
  es_prueba: boolean;
  con_acceso: boolean;
  acceso_hasta: string | null;
  prueba_hasta: string | null;
  primer_cobro_en: string | null;
  creado_en: string;
  ultimo_aviso_hotmart: string | null;
  tiene_cuenta: boolean;
  ultima_visita: string | null;
  pasos: number;
  pagado: number | null;
  moneda: string | null;
};

// ── Formato ──
export const fmtNum = (n: number) => n.toLocaleString('es');
export function fmtDinero(n: number, moneda = 'USD'): string {
  try {
    return n.toLocaleString('es', { style: 'currency', currency: moneda, maximumFractionDigits: n % 1 === 0 ? 0 : 2 });
  } catch {
    return `${n.toLocaleString('es')} ${moneda}`;
  }
}
export const pct = (a: number, b: number): number | null => (b > 0 ? Math.round((a / b) * 100) : null);
export function fechaCorta(iso: string): string {
  return new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('es', { day: 'numeric', month: 'short' });
}
export function nombreMes(iso: string, conAnio = true): string {
  const t = new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('es', conAnio ? { month: 'long', year: 'numeric' } : { month: 'short' });
  return t.charAt(0).toUpperCase() + t.slice(1);
}
export function haceCuanto(iso: string | null): string {
  if (!iso) return 'nunca';
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 2) return 'hace un momento';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `hace ${h} h`;
  return `hace ${Math.round(h / 24)} días`;
}

export const NOMBRE_PRODUCTO: Record<string, string> = { mi_refugio: 'Mi Refugio (app)', cuaderno: 'Cuaderno', kit: 'Kit de Rescate' };

export function nombreCanal(c: string): string {
  const fijo: Record<string, string> = {
    directo: 'Sin enlace de origen',
    manual: 'Agregada a mano',
    ig_bio: 'Bio de Instagram',
    ig_historia: 'Historias de Instagram',
    ig: 'Instagram',
    fb_pagina: 'Página de Facebook',
    fb_grupo: 'Grupos de Facebook',
    wa: 'WhatsApp',
  };
  if (fijo[c]) return fijo[c];
  const qr = /^cuaderno-(\d)$/.exec(c);
  if (qr) return `QR del cuaderno (parte ${qr[1]})`;
  return c;
}

export const ESTADOS: Record<string, { nombre: string; tono: 'ok' | 'aviso' | 'mal' | 'neutro' }> = {
  activa: { nombre: 'Pagando', tono: 'ok' },
  prueba: { nombre: 'En prueba', tono: 'aviso' },
  manual: { nombre: 'Acceso a mano', tono: 'ok' },
  atrasada: { nombre: 'Pago atrasado', tono: 'mal' },
  cancelada: { nombre: 'Canceló', tono: 'neutro' },
  vencida: { nombre: 'Pago no concretado', tono: 'mal' },
  reembolsada: { nombre: 'Reembolsada', tono: 'neutro' },
  contracargo: { nombre: 'Contracargo', tono: 'mal' },
  revocada: { nombre: 'Acceso quitado', tono: 'neutro' },
};

// ── Cálculos de negocio ──

/** "Facturaste X y te quedaron Y": solo con ventas que traen el detalle de comisiones de Hotmart.
 *  Los costos fijos y el gasto en anuncios están en USD: solo se restan de la moneda USD. */
export function gananciaReal(d: DatosPanel) {
  const imp = d.dinero.impuestos_pct;
  return d.dinero.ganancia.map((g) => {
    const neto = g.neto ?? 0;
    const impuestos = imp === null ? null : (neto * imp) / 100;
    const esUsd = g.moneda === 'USD';
    const fijos = esUsd ? d.dinero.costos_fijos_usd : null;
    const anuncios = esUsd ? d.dinero.gasto_canales_usd : null;
    const limpio = neto - (impuestos ?? 0) - (fijos ?? 0) - (anuncios ?? 0);
    const faltan: string[] = [];
    if (impuestos === null) faltan.push('impuestos');
    if (esUsd && fijos === null) faltan.push('costos fijos');
    return {
      moneda: g.moneda,
      facturado: g.facturado ?? 0,
      hotmart: g.hotmart ?? 0,
      afiliados: g.afiliados ?? 0,
      neto,
      impuestos,
      fijos,
      anuncios,
      limpio,
      margen: g.facturado ? Math.round((limpio / g.facturado) * 100) : null,
      faltan,
    };
  });
}

/** Ingreso mensual fijo de suscripciones, a precio de lista (USD). */
export function ingresoMensualFijo(d: DatosPanel): number {
  const s = d.suscripciones;
  return s.activas_mensual * d.precios_lista_usd.mensual + s.activas_anual * (d.precios_lista_usd.anual / 12);
}

export function pagando(d: DatosPanel): number {
  return d.suscripciones.activas_mensual + d.suscripciones.activas_anual;
}

/** Cancelaciones del mes sobre las que pagaban (las que siguen + las que se fueron este mes). */
export function churn(d: DatosPanel) {
  const s = d.suscripciones;
  const base = pagando(d) + s.cancelo_voluntario + s.pago_fallido;
  return {
    voluntario: s.cancelo_voluntario,
    involuntario: s.pago_fallido,
    tasa: base > 0 ? pct(s.cancelo_voluntario + s.pago_fallido, base) : null,
  };
}

/** Lo que deja en promedio cada clienta que pagó la app (neto Hotmart, hasta hoy). */
export function ltv(d: DatosPanel): number | null {
  const l = d.ltv;
  if (!l.neto_total || l.clientas_que_pagaron === 0) return null;
  return l.neto_total / l.clientas_que_pagaron;
}

export type Seccion = 'resumen' | 'ventas' | 'clientas' | 'uso' | 'canales' | 'salud' | 'costos';
export type Aviso = { tono: 'mal' | 'aviso' | 'info'; que: string; porque: string; hacer: string; ir?: Seccion };

/** Avisos para la dueña: qué pasó → por qué importa → qué hacer. Solo con datos reales. */
export function avisos(d: DatosPanel): Aviso[] {
  const out: Aviso[] = [];
  const s = d.salud;
  if (s.hotmart_errores_7d > 0) {
    out.push({
      tono: 'mal',
      que: `${s.hotmart_errores_7d === 1 ? 'Un aviso de Hotmart falló' : `${s.hotmart_errores_7d} avisos de Hotmart fallaron`} esta semana`,
      porque: 'Si un aviso falla, una clienta podría pagar y no recibir su acceso.',
      hacer: 'Mira cuál fue y pídele a quien te ayuda con la web que lo revise. Hotmart reintenta solo, pero conviene confirmarlo.',
      ir: 'salud',
    });
  }
  if (s.hotmart_rechazados_7d > 0) {
    out.push({
      tono: 'aviso',
      que: `${s.hotmart_rechazados_7d} ${s.hotmart_rechazados_7d === 1 ? 'aviso llegó' : 'avisos llegaron'} sin la clave de Hotmart y se rechazaron`,
      porque: 'Puede ser una prueba nuestra o alguien intentando entrar. Tus datos están protegidos.',
      hacer: 'Si nadie estaba haciendo pruebas, pídele a quien te ayuda con la web que lo revise.',
      ir: 'salud',
    });
  }
  const ew = d.errores_web;
  if (ew && ew.ultimos_7d >= 5) {
    out.push({
      tono: 'aviso',
      que: `La web tuvo ${fmtNum(ew.ultimos_7d)} errores técnicos esta semana`,
      porque: 'Alguna visitante o clienta pudo ver una página que no cargó o un botón que no respondió.',
      hacer: 'Mira cuáles fueron en Salud y pásaselos a quien te ayuda con la web.',
      ir: 'salud',
    });
  }
  const c = churn(d);
  if (c.involuntario >= 2 && c.involuntario > c.voluntario) {
    out.push({
      tono: 'mal',
      que: `${c.involuntario} clientas perdieron el pago por tarjeta este mes`,
      porque: 'No quisieron irse: se les cayó el cobro. Es dinero que se puede recuperar.',
      hacer: 'Búscalas con el filtro "Pago atrasado" y escríbeles para que actualicen su tarjeta en Hotmart.',
      ir: 'clientas',
    });
  }
  for (const g of gananciaReal(d)) {
    if (g.facturado > 0 && g.limpio < 0) {
      out.push({
        tono: 'mal',
        que: `Este mes vas perdiendo ${fmtDinero(Math.abs(g.limpio), g.moneda)}`,
        porque: 'Tus costos superan lo que te queda de las ventas.',
        hacer: 'Revisa qué gasto puedes bajar o pausar, sobre todo anuncios que no venden.',
        ir: 'costos',
      });
    }
  }
  for (const k of d.canales) {
    // El gasto se anota en USD: solo se compara si las comisiones también llegan en USD (o no hay ventas).
    const mismaMoneda = d.ltv.moneda === null || d.ltv.moneda === 'USD';
    if (mismaMoneda && k.gasto && k.gasto > 0 && (k.neto ?? 0) < k.gasto) {
      out.push({
        tono: 'aviso',
        que: `${nombreCanal(k.canal)} costó ${fmtDinero(k.gasto)} y dejó ${fmtDinero(k.neto ?? 0, 'USD')}`,
        porque: 'Ese canal está perdiendo dinero este mes.',
        hacer: 'Prueba otro mensaje o pausa ese gasto hasta ver ventas.',
      });
    }
  }
  const ventasUnicas = d.dinero.por_producto.some((p) => (p.producto === 'cuaderno' || p.producto === 'kit') && p.ventas > 0);
  if (s.productos_unicos_conectados === 0 && !ventasUnicas) {
    out.push({
      tono: 'aviso',
      que: 'Las ventas del cuaderno y del kit todavía no llegan aquí',
      porque: 'Hoy Hotmart solo le avisa al panel las ventas de la app, así que tus números de dinero salen incompletos.',
      hacer: 'Pídele a quien te ayuda con la web que conecte el cuaderno y el kit a Hotmart. Solo necesita el número de producto de cada uno (lo ves en Hotmart, en Productos).',
    });
  }
  if (d.dinero.ventas_sin_comision > 0) {
    out.push({
      tono: 'info',
      que: `${d.dinero.ventas_sin_comision} ${d.dinero.ventas_sin_comision === 1 ? 'venta no trae' : 'ventas no traen'} el detalle de comisiones`,
      porque: 'Sin ese detalle no puedo calcular cuánto te quedó de esas ventas.',
      hacer: 'No tienes que hacer nada: las ventas nuevas ya lo guardan.',
    });
  }
  return out;
}
