// Genera components/app/refugio/pasos.ts con los 21 pasos del cuaderno (texto plano).
// Fuente única: productos/workbook/pasos-*.js (pasos 2-21) + el Paso 1 escrito a mano abajo
// (en el cuaderno vive dentro de workbook.html). Correr: node scripts/generar-pasos-app.cjs
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..', '..', 'productos', 'workbook');
const pasos = ['reconocer', 'recuperarte', 'recibir'].flatMap((e) => require(path.join(raiz, `pasos-${e}.js`)));
const plano = (s) => String(s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
// En la app no hay páginas para escribir: se escribe en el cuaderno (lo tiene quien compra la app).
const enApp = (s) =>
  plano(s)
    .replace(/en la página siguiente/g, 'en tu cuaderno')
    .replace(/en las páginas finales/g, 'en las páginas finales de tu cuaderno')
    .replace(/escríbelo aquí abajo/g, 'escríbelo en tu cuaderno');
const apoyo = (lista) =>
  (lista ?? []).map((a) => ({
    tipo: a.tipo,
    ...(a.titulo ? { titulo: plano(a.titulo) } : {}),
    ...(a.items ? { items: a.items.map(plano) } : {}),
    ...(a.texto ? { texto: plano(a.texto) } : {}),
  }));

const paso1 = {
  n: 1,
  etapa: 1,
  titulo: 'El inventario de lo que sostienes',
  min: 3,
  cuenta:
    'Una noche, cuando todos dormían, me senté en la cocina con un cuaderno. Quería entender por qué estaba tan cansada si "no había hecho nada especial" ese día. A la media hora tenía dos páginas llenas. Por primera vez no me sentí floja ni exagerada: me sentí cansada con razón.',
  practica: [
    'Pon una alarma de 3 minutos. Anota todo lo que sostienes, sin ordenar ni juzgar: tareas, personas, preocupaciones, cosas que recuerdas por otros. Cuando suene la alarma, para, aunque no hayas terminado.',
  ],
  minima: 'Escribe solo tres cosas que sostienes hoy y que nadie ve. Con eso ya empezaste.',
  frase: 'No soy floja. Estoy cargando mucho.',
  apoyo: [
    {
      tipo: 'lista',
      titulo: 'Para que no se te escape nada',
      items: [
        'Casa: comida, limpieza, compras, cuentas, arreglos.',
        'Personas: hijos, pareja, padres, hermanos, amigas.',
        'Trabajo: lo tuyo y lo que "terminas haciendo" por otros.',
        'Dinero: pagos, deudas, ahorros, quién presta a quién.',
        'Lo invisible: recordar fechas, anticipar problemas, calmar ánimos.',
        'Emociones: lo que callas para no preocupar a nadie.',
      ],
    },
  ],
};

const lista = [
  paso1,
  ...pasos.map((p) => ({
    n: p.n,
    etapa: p.etapa,
    titulo: plano(p.titulo),
    min: Number(p.practicaMin) || 2,
    cuenta: plano(p.cuenta?.[0]),
    practica: (p.practica ?? []).map(enApp),
    minima: enApp(p.minima),
    frase: plano(p.frase).replace(/^"|"$/g, ''),
    apoyo: apoyo(p.apoyo),
  })),
].sort((a, b) => a.n - b.n);

if (lista.length !== 21) throw new Error(`Se esperaban 21 pasos y hay ${lista.length}`);

const salida = `// ARCHIVO GENERADO por scripts/generar-pasos-app.cjs — no editar a mano.
// Los 21 pasos del cuaderno "De Luchar a Merecer" (texto plano para la app).

export type EtapaId = 1 | 2 | 3;

export type Paso = {
  n: number;
  etapa: EtapaId;
  titulo: string;
  /** Minutos de la micropráctica. */
  min: number;
  /** Lo que Lía cuenta (primer párrafo). */
  cuenta: string;
  practica: string[];
  /** La versión mínima, para los días difíciles. */
  minima: string;
  frase: string;
  /** Material de apoyo de la práctica (listas, pasos, cajas, citas). */
  apoyo: Apoyo[];
};

export type Apoyo = {
  tipo: 'lista' | 'caja' | 'cita' | 'pasos' | 'texto';
  titulo?: string;
  items?: string[];
  texto?: string;
};

export const PASOS: Paso[] = ${JSON.stringify(lista, null, 2)};
`;
fs.writeFileSync(path.join(__dirname, '..', 'components', 'app', 'refugio', 'pasos.ts'), salida);
console.log('ok', lista.length);
