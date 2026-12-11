// ARCHIVO GENERADO por scripts/generar-pasos-app.cjs — no editar a mano.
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

export const PASOS: Paso[] = [
  {
    "n": 1,
    "etapa": 1,
    "titulo": "El inventario de lo que sostienes",
    "min": 3,
    "cuenta": "Una noche, cuando todos dormían, me senté en la cocina con un cuaderno. Quería entender por qué estaba tan cansada si \"no había hecho nada especial\" ese día. A la media hora tenía dos páginas llenas. Por primera vez no me sentí floja ni exagerada: me sentí cansada con razón.",
    "practica": [
      "Pon una alarma de 3 minutos. Anota todo lo que sostienes, sin ordenar ni juzgar: tareas, personas, preocupaciones, cosas que recuerdas por otros. Cuando suene la alarma, para, aunque no hayas terminado."
    ],
    "minima": "Escribe solo tres cosas que sostienes hoy y que nadie ve. Con eso ya empezaste.",
    "frase": "No soy floja. Estoy cargando mucho.",
    "apoyo": [
      {
        "tipo": "lista",
        "titulo": "Para que no se te escape nada",
        "items": [
          "Casa: comida, limpieza, compras, cuentas, arreglos.",
          "Personas: hijos, pareja, padres, hermanos, amigas.",
          "Trabajo: lo tuyo y lo que \"terminas haciendo\" por otros.",
          "Dinero: pagos, deudas, ahorros, quién presta a quién.",
          "Lo invisible: recordar fechas, anticipar problemas, calmar ánimos.",
          "Emociones: lo que callas para no preocupar a nadie."
        ]
      }
    ]
  },
  {
    "n": 2,
    "etapa": 1,
    "titulo": "La trampa de ser la fuerte",
    "min": 2,
    "cuenta": "En mi familia siempre me decían lo mismo: \"Tú eres la fuerte, tú puedes con todo.\" Y yo me lo creía con orgullo. Era la que no lloraba en los velorios, la que organizaba todo cuando alguien se enfermaba, la que prestaba dinero aunque después no le alcanzara.",
    "practica": [
      "Elige una sola cosa que cargas por costumbre (no por necesidad) y déjala en pausa durante dos horas. Puede ser revisar el grupo de WhatsApp, recoger lo que otro dejó tirado o resolver algo que no te pidieron.",
      "Cuando pasen las dos horas, mira a tu alrededor y pregúntate: ¿se cayó el mundo?"
    ],
    "minima": "En lugar de dos horas, deja una sola cosa en pausa durante 20 minutos. Por ejemplo, no contestes el grupo de la familia mientras te tomas un café. Veinte minutos también son una prueba.",
    "frase": "Puedo ser fuerte y, aun así, no hacerlo sola.",
    "apoyo": [
      {
        "tipo": "lista",
        "titulo": "Ideas de cosas para dejar en pausa",
        "items": [
          "Contestar un mensaje que no es urgente.",
          "Ordenar algo que otra persona desordenó.",
          "Recordarle a alguien algo que es su responsabilidad.",
          "Revisar si todos comieron, si todos llegaron, si todos están bien.",
          "Arreglar un problema que nadie te pidió resolver."
        ]
      },
      {
        "tipo": "caja",
        "titulo": "Si te da ansiedad",
        "items": [
          "Es normal sentir incomodidad al soltar algo, aunque sea pequeño. Tu cuerpo está acostumbrado a estar en alerta. Respira, recuérdate que son solo dos horas, y observa qué pasa. Casi siempre, no pasa nada."
        ]
      }
    ]
  },
  {
    "n": 3,
    "etapa": 1,
    "titulo": "¿Dónde aprendiste a poder con todo?",
    "min": 3,
    "cuenta": "Mi mamá trabajaba todo el día y cuando llegaba a la casa seguía trabajando. Nunca la vi sentarse a comer tranquila: siempre estaba de pie, sirviendo a todos, y comía lo que sobraba. Si alguien le decía \"siéntate\", contestaba \"ahorita\", y ese ahorita nunca llegaba.",
    "practica": [
      "Lee la lista de mandatos de abajo y marca los que reconoces en tu vida. Después elige uno solo y escríbelo en tu cuaderno con tus propias palabras."
    ],
    "minima": "Lee la lista de mandatos y marca solo el que más te suena. No tienes que escribir nada hoy: reconocerlo ya es suficiente.",
    "frase": "Lo aprendí, y lo puedo desaprender.",
    "apoyo": [
      {
        "tipo": "lista",
        "titulo": "Mandatos que muchas mujeres heredan",
        "items": [
          "\"Primero están los demás; tú después.\"",
          "\"Una buena mujer no se queja.\"",
          "\"Descansar es perder el tiempo.\"",
          "\"Pedir ayuda es molestar.\"",
          "\"Si no lo haces tú, nadie lo va a hacer bien.\"",
          "\"Hay que poder con todo y que no se note.\"",
          "\"Lo que es para ti, primero tienes que ganártelo.\""
        ]
      },
      {
        "tipo": "cita",
        "texto": "No elegí estas reglas, pero puedo elegir cuáles sigo obedeciendo."
      }
    ]
  },
  {
    "n": 4,
    "etapa": 1,
    "titulo": "Tu cuerpo lleva la cuenta",
    "min": 3,
    "cuenta": "Durante meses tuve dolor de cuello y de espalda. Pensé que era la almohada, después la silla del trabajo, después la edad. Hasta que una noche, acostada, me di cuenta de que tenía la mandíbula apretada. La aflojé y sentí que todo mi cuerpo soltaba algo que llevaba horas sosteniendo.",
    "practica": [
      "Haz un recorrido por tu cuerpo, de la cabeza a los pies. Detente en cada zona unos segundos y nota si está tensa, cansada o tranquila. No intentes cambiar nada: solo nota. Al terminar, marca en tu cuaderno dónde sentiste más carga."
    ],
    "minima": "Haz una sola cosa: afloja la mandíbula y deja caer los hombros mientras sueltas el aire despacio. Tres respiraciones. Puedes hacerlo ahora mismo, mientras lees esto.",
    "frase": "Mi cuerpo no me falla: me avisa.",
    "apoyo": [
      {
        "tipo": "pasos",
        "titulo": "El recorrido, paso a paso",
        "items": [
          "Frente y mandíbula: ¿están apretadas? Separa un poco los dientes.",
          "Hombros: ¿están subidos? Déjalos caer al exhalar.",
          "Pecho: ¿la respiración es corta? Deja salir el aire un poco más lento de lo que entra.",
          "Estómago: ¿hay un nudo? Pon una mano encima y respira hacia ella.",
          "Manos y piernas: ¿están quietas o inquietas? Abre las manos."
        ]
      },
      {
        "tipo": "caja",
        "titulo": "Importante",
        "items": [
          "Esta práctica no reemplaza una consulta médica. Si tienes dolores frecuentes, problemas para dormir que no ceden o síntomas que te preocupan, ve con un profesional de la salud. Cuidar tu cuerpo también es parte de merecer."
        ]
      }
    ]
  },
  {
    "n": 5,
    "etapa": 1,
    "titulo": "Lo que es tuyo y lo que no",
    "min": 3,
    "cuenta": "Durante años sentí que la felicidad de todos dependía de mí. Si mi hermano estaba triste, yo tenía que animarlo. Si mi pareja estaba de mal humor, yo tenía que arreglarlo. Si una amiga tenía un problema de dinero, yo tenía que encontrar la solución, aunque eso significara quedarme sin nada.",
    "practica": [
      "Toma tu inventario del Paso 1. Al lado de cada cosa, escribe una letra: M (mío) si es tuyo, C si es compartido y debería repartirse, u O si en realidad le corresponde a otra persona."
    ],
    "minima": "No revises todo tu inventario. Elige solo tres cosas de tu lista y ponles la letra que corresponde. Con tres es suficiente para empezar a ver la diferencia.",
    "frase": "Acompañar no es cargar.",
    "apoyo": [
      {
        "tipo": "texto",
        "titulo": "Tres preguntas para decidir",
        "items": [
          "1. ¿De quién es la consecuencia? Si alguien no paga su recibo, ¿quién se queda sin luz? Normalmente, la responsabilidad es de quien vive la consecuencia.",
          "2. ¿Me lo pidieron o lo tomé yo? Muchas cargas no nos las dio nadie: las agarramos antes de que alguien más pudiera moverse.",
          "3. ¿Esta persona podría hacerlo si yo no estuviera? Si la respuesta es sí, quizás es momento de dejar que lo haga."
        ]
      },
      {
        "tipo": "cita",
        "texto": "Puedo acompañar a quien quiero sin cargar con lo que le toca vivir."
      }
    ]
  },
  {
    "n": 6,
    "etapa": 1,
    "titulo": "La culpa, la guardiana de la puerta",
    "min": 2,
    "cuenta": "Un sábado mis hijos se fueron a casa de su papá y la casa quedó en silencio. Me prometí descansar. Me acosté en el sillón con una serie y una taza de té. A los diez minutos ya estaba pensando en la ropa sin doblar. A los veinte, me levanté \"solo un ratito\" a recoger la cocina. A la hora, estaba limpiando el baño.",
    "practica": [
      "La próxima vez que sientas culpa, haz una pausa y pregúntale a la guardiana: \"¿A quién le hice daño?\" Si la respuesta es \"a nadie\", di en voz baja: \"Gracias por cuidarme. Hoy no te necesito.\" Y sigue con lo que estabas haciendo."
    ],
    "minima": "Cuando aparezca la culpa, solo nómbrala en voz baja: \"Ahí está la guardiana\". Ponerle nombre ya le quita fuerza. No tienes que hacer nada más.",
    "frase": "Sentir culpa no significa que esté haciendo algo malo.",
    "apoyo": [
      {
        "tipo": "caja",
        "titulo": "Culpa real o culpa heredada",
        "items": [
          "Culpa real: le gritaste a alguien sin razón, rompiste una promesa, hiciste daño. → Te invita a reparar.",
          "Culpa heredada: te sentaste, dijiste que no, compraste algo para ti, pediste ayuda. → No hay nada que reparar. Solo una regla vieja que se activó."
        ]
      },
      {
        "tipo": "texto",
        "titulo": "No esperes a dejar de sentirla",
        "items": [
          "Al principio la culpa va a seguir apareciendo. Eso no significa que estés haciendo algo mal. La culpa no se va pensando: se va actuando a pesar de ella, una y otra vez, hasta que tu cuerpo aprende que descansar no trae ninguna catástrofe."
        ]
      }
    ]
  },
  {
    "n": 7,
    "etapa": 1,
    "titulo": "Tu \"sí\" automático",
    "min": 1,
    "cuenta": "Me invitaron a organizar la fiesta de fin de año del trabajo. Antes de que terminaran la frase, ya había dicho que sí. Esa semana tenía entregas, mi mamá estaba enferma y yo apenas dormía. Pero el \"sí\" me salió solo, como un reflejo.",
    "practica": [
      "Durante el día de hoy, cada vez que alguien te pida algo, contesta con una frase puente en lugar de un \"sí\" inmediato. Después decides con calma."
    ],
    "minima": "Escoge una sola frase puente de la lista y guárdala en las notas de tu celular. Así la tienes a mano la próxima vez que alguien te pida algo.",
    "frase": "Tengo derecho a pensarlo antes de contestar.",
    "apoyo": [
      {
        "tipo": "lista",
        "titulo": "Frases puente para ganar tiempo",
        "items": [
          "\"Déjame revisar y te confirmo.\"",
          "\"Ahora mismo no te puedo decir, te aviso en la tarde.\"",
          "\"Lo pienso y te contesto mañana.\"",
          "\"Tengo que ver cómo está mi semana.\"",
          "\"Me encantaría ayudarte, déjame ver si puedo.\""
        ]
      },
      {
        "tipo": "caja",
        "titulo": "Para decidir después",
        "items": [
          "Pregúntate: ¿Quiero hacerlo, puedo hacerlo y tengo energía para hacerlo? Si alguna de las tres respuestas es \"no\", tienes derecho a negarte o a ofrecer algo más pequeño."
        ]
      },
      {
        "tipo": "cita",
        "texto": "Un \"sí\" que no quiero dar es un \"no\" que me doy a mí."
      }
    ]
  },
  {
    "n": 8,
    "etapa": 2,
    "titulo": "Descansar no se gana: se necesita",
    "min": 3,
    "cuenta": "Yo tenía una regla secreta: \"Cuando termine todo, descanso.\" Me la repetía cada día. El problema es que nunca terminaba todo. Siempre aparecía otra cosa: un mensaje, una mancha, un pendiente de alguien más. Así pasaron años en los que solo descansaba cuando me enfermaba.",
    "practica": [
      "Hoy vas a descansar antes de terminar tus pendientes. Elige un momento del día, pon una alarma de 3 minutos y no hagas nada productivo: siéntate, mira por la ventana, toma algo caliente. Cuando suene, sigue con tu día."
    ],
    "minima": "Si hoy no puedes ni tres minutos, toma un vaso de agua sentada, sin hacer nada más. Eso también es descanso, y también cuenta.",
    "frase": "Descansar es mantenimiento, no premio.",
    "apoyo": [
      {
        "tipo": "lista",
        "titulo": "Qué cuenta como descanso",
        "items": [
          "Sentarte sin el celular en la mano.",
          "Tomar un café o un té despacio, sin hacer otra cosa.",
          "Cerrar los ojos y escuchar una canción que te guste.",
          "Estirarte, caminar unos minutos o mirar el cielo."
        ]
      }
    ]
  },
  {
    "n": 9,
    "etapa": 2,
    "titulo": "Tres minutos que nadie te puede quitar",
    "min": 3,
    "cuenta": "Cuando leí que tenía que \"dedicarme una hora al día\", me reí. ¿Una hora? Yo no tenía ni diez minutos para ir al baño tranquila. Esos consejos me hacían sentir peor, como si cuidarme fuera otra tarea imposible en mi lista.",
    "practica": [
      "Elige tu momento fijo de 3 minutos para esta semana: al despertar, en el carro, en la ducha, después de comer o antes de dormir. Hoy úsalo con la respiración de abajo."
    ],
    "minima": "Haz solo tres respiraciones largas, soltando el aire más lento de lo que entra. Toma menos de un minuto y ya es un descanso real.",
    "frase": "Estos tres minutos son míos.",
    "apoyo": [
      {
        "tipo": "pasos",
        "titulo": "Respiración para soltar (3 minutos)",
        "items": [
          "Siéntate o recuéstate. Pon una mano en el pecho y otra en el estómago.",
          "Toma aire por la nariz contando hasta 4, sintiendo cómo se infla tu estómago.",
          "Suelta el aire despacio por la boca contando hasta 6, como si apagaras una vela sin prisa.",
          "Repite hasta que suene la alarma. Si tu mente se va a los pendientes, vuelve a contar, sin regañarte."
        ]
      }
    ]
  },
  {
    "n": 10,
    "etapa": 2,
    "titulo": "Tu primer \"no\" amable",
    "min": 2,
    "cuenta": "La primera vez que dije que no de verdad, me temblaban las manos. Una prima me pidió que le cuidara a sus hijos el fin de semana, como tantas otras veces. Yo estaba agotada y tenía planes de descansar. Le dije: \"Esta vez no puedo, pero espero que encuentres a alguien.\" Y me quedé esperando la catástrofe.",
    "practica": [
      "Elige una petición pequeña que vas a rechazar hoy o esta semana. Prepara tu \"no\" con la fórmula de abajo y escríbelo antes de decirlo."
    ],
    "minima": "No digas el \"no\" todavía. Solo escribe la frase exacta que te gustaría decir. Tenerla escrita ya te prepara para cuando llegue el momento.",
    "frase": "Mi «no» también es una forma de cuidarme.",
    "apoyo": [
      {
        "tipo": "caja",
        "titulo": "La fórmula del \"no\" amable",
        "items": [
          "Reconoce + No claro + Cierre cálido.",
          "\"Gracias por pensar en mí. Esta vez no voy a poder. Ojalá te salga muy bien.\"",
          "\"Entiendo que lo necesitas. Hoy no puedo ayudarte con eso. ¿Te parece si lo vemos otro día?\"",
          "\"Me encantaría, pero ahora no tengo energía para eso. Te quiero mucho.\""
        ]
      }
    ]
  },
  {
    "n": 11,
    "etapa": 2,
    "titulo": "Bien hecho es suficiente",
    "min": 2,
    "cuenta": "Yo no solo hacía todo: lo hacía perfecto. La casa tenía que estar impecable antes de una visita, los regalos envueltos con moño, los reportes del trabajo revisados tres veces. Si algo salía \"más o menos\", me quedaba pensándolo toda la noche.",
    "practica": [
      "Elige una tarea de hoy y hazla al 70%: bien, pero no perfecta. Tiende la cama sin estirar cada arruga, manda el mensaje sin releerlo cinco veces o deja que otro haga algo a su manera sin corregirlo."
    ],
    "minima": "Solo nota un momento de hoy en que quisiste corregir algo que estaba \"bien\". No tienes que contenerte todavía: solo darte cuenta.",
    "frase": "Bien hecho es suficiente.",
    "apoyo": [
      {
        "tipo": "lista",
        "titulo": "Tareas que suelen aguantar el 70%",
        "items": [
          "La limpieza de un día normal (no la de la visita importante).",
          "La forma en que otros doblan la ropa o lavan los platos.",
          "Las comidas de entre semana.",
          "Los mensajes y correos que no son decisivos."
        ]
      }
    ]
  },
  {
    "n": 12,
    "etapa": 2,
    "titulo": "Soltar el control sin que el mundo se caiga",
    "min": 3,
    "cuenta": "Durante mucho tiempo pensé que si yo soltaba algo, todo se iba a derrumbar. Que si no le recordaba a mi pareja la cita del médico, no iba a ir. Que si no organizaba yo la fiesta, no iba a haber fiesta. Que si no contestaba yo el correo, el cliente se iba a perder.",
    "practica": [
      "Elige una tarea de tu inventario marcada con C (compartida) en el Paso 5 y pásasela a alguien esta semana, usando los cuatro pasos de abajo."
    ],
    "minima": "Solo escribe el nombre de una tarea que podrías pasar y a quién se la darías. Pensarlo ya es el primer paso para soltarla.",
    "frase": "Distinto no es lo mismo que mal.",
    "apoyo": [
      {
        "tipo": "pasos",
        "titulo": "Cómo pasar una tarea sin que regrese a ti",
        "items": [
          "Di qué y para cuándo: \"¿Puedes encargarte de las compras de la semana? Las necesitamos para el sábado.\"",
          "Da lo necesario: la lista, el dinero, el contacto. No el manual completo.",
          "Suelta el cómo: si lo hace distinto a ti, pero funciona, está bien.",
          "No rescates: si algo sale mal, deja que lo resuelva quien lo hizo."
        ]
      }
    ]
  },
  {
    "n": 13,
    "etapa": 2,
    "titulo": "Una noche sin nudo en el estómago",
    "min": 3,
    "cuenta": "Las noches eran lo peor. Durante el día estaba tan ocupada que no tenía tiempo de sentir nada. Pero cuando todos se dormían y por fin me acostaba, llegaba el nudo. La cabeza empezaba a repasar todo: lo que no hice, lo que tengo que hacer mañana, lo que dije mal, lo que podría salir mal.",
    "practica": [
      "Esta noche haz el ritual de cierre de 3 minutos de abajo, antes de agarrar el celular en la cama."
    ],
    "minima": "Solo haz el último paso: tres respiraciones largas y la frase \"Por hoy, ya es suficiente\". Puedes hacerlo con los ojos cerrados, ya acostada.",
    "frase": "Por hoy, ya es suficiente.",
    "apoyo": [
      {
        "tipo": "pasos",
        "titulo": "Ritual de cierre del día",
        "items": [
          "Vacía la cabeza (1 min): escribe en un papel todo lo que tienes pendiente para mañana. Ciérralo y déjalo lejos de la cama.",
          "Reconoce el día (1 min): escribe una cosa que hiciste bien hoy, por pequeña que sea.",
          "Suelta el cuerpo (1 min): respira hondo tres veces y, al soltar el aire, di en tu mente: \"Por hoy, ya es suficiente\"."
        ]
      }
    ]
  },
  {
    "n": 14,
    "etapa": 2,
    "titulo": "Háblate como a tu mejor amiga",
    "min": 2,
    "cuenta": "Un día se me olvidó la reunión de la escuela de mi hijo. Me di cuenta en la noche y empecé a decirme cosas horribles en la cabeza: \"Eres un desastre, no puedes con nada, qué clase de mamá eres.\" Esa noche lloré, convencida de que era la peor.",
    "practica": [
      "La próxima vez que te equivoques o te sientas mal contigo, haz la pregunta de la amiga: \"¿Qué le diría a mi mejor amiga si le pasara esto?\" Y dite eso mismo, con las mismas palabras."
    ],
    "minima": "Pon una mano en tu pecho y di en voz baja: \"Esto es difícil, y estoy haciendo lo que puedo\". Solo eso.",
    "frase": "Me hablo con el cariño que le doy a quien quiero.",
    "apoyo": [
      {
        "tipo": "caja",
        "titulo": "De la voz dura a la voz amiga",
        "items": [
          "\"Eres un desastre\" → \"Tienes muchas cosas encima. Es normal que algo se te escape.\"",
          "\"Nunca haces nada bien\" → \"Hoy algo salió mal, y muchas otras cosas salieron bien.\"",
          "\"Eres egoísta por descansar\" → \"Estás cansada y descansar es lo que necesitas.\""
        ]
      }
    ]
  },
  {
    "n": 15,
    "etapa": 3,
    "titulo": "¿Por qué te cuesta tanto recibir?",
    "min": 2,
    "cuenta": "Mi amiga me invitó a comer por mi cumpleaños. Cuando llegó la cuenta, la agarré yo. Ella insistió, yo insistí más, y terminamos discutiendo frente al mesero. Al final pagué la mitad, y salí sintiéndome extraña: ¿por qué me costaba tanto que alguien me regalara una comida?",
    "practica": [
      "Hoy, cuando alguien te ofrezca algo (ayuda, un cumplido, un café, que lave los platos), no lo rechaces. Solo di \"gracias\" y déjalo pasar. Observa qué sientes en el cuerpo."
    ],
    "minima": "Solo nota hoy cuántas veces dices \"no te preocupes\" o \"no hace falta\" cuando alguien te ofrece algo. Contarlas ya es un paso.",
    "frase": "Recibir también es parte del amor.",
    "apoyo": [
      {
        "tipo": "lista",
        "titulo": "Las razones más comunes para no recibir",
        "items": [
          "\"Si me dan algo, luego tengo que devolverlo.\"",
          "\"No quiero ser una carga para nadie.\"",
          "\"Si acepto ayuda, van a pensar que no puedo.\"",
          "\"Yo lo hago más rápido y mejor.\"",
          "\"No me lo merezco.\""
        ]
      }
    ]
  },
  {
    "n": 16,
    "etapa": 3,
    "titulo": "Un \"gracias\" sin devolver nada",
    "min": 1,
    "cuenta": "—Qué bonito te queda ese vestido —me dijo una compañera.—Ay, ¿este? Es viejísimo, lo compré en oferta —contesté.",
    "practica": [
      "Esta semana, cada vez que recibas un cumplido, responde solo \"Gracias\" o \"Gracias, qué lindo que lo notes\". Después respira y deja que la frase se quede contigo un momento."
    ],
    "minima": "Recuerda el último cumplido que recibiste y escríbelo en tu cuaderno. Léelo en voz alta y di \"gracias\". También cuenta.",
    "frase": "Gracias. Así, sin devolver nada.",
    "apoyo": [
      {
        "tipo": "caja",
        "titulo": "Cambia la respuesta automática",
        "items": [
          "\"Qué rico cocinas\" → En vez de: \"Ay, si me quedó salado\" · Mejor: \"Gracias, me alegra que te guste.\"",
          "\"Hiciste un gran trabajo\" → En vez de: \"No fue nada\" · Mejor: \"Gracias, le puse mucho esfuerzo.\"",
          "\"Te ves muy bien\" → En vez de: \"Es que estoy maquillada\" · Mejor: \"Gracias, me siento bien hoy.\""
        ]
      }
    ]
  },
  {
    "n": 17,
    "etapa": 3,
    "titulo": "Pedir ayuda en voz alta",
    "min": 3,
    "cuenta": "Durante años esperé que los demás adivinaran que necesitaba ayuda. Suspiraba fuerte mientras lavaba los platos. Decía \"qué cansada estoy\" esperando que alguien se ofreciera. Y cuando nadie lo hacía, me enojaba en silencio: \"Nadie me ayuda, nadie se da cuenta.\"",
    "practica": [
      "Hoy vas a hacer una petición clara, en voz alta o por mensaje. Usa la fórmula de abajo y escríbela antes de decirla."
    ],
    "minima": "Pide algo muy pequeño: que te pasen la sal, que alguien cierre la puerta, que te traigan un vaso de agua. Pedir lo pequeño entrena para pedir lo grande.",
    "frase": "Pedir no es molestar: es comunicarme.",
    "apoyo": [
      {
        "tipo": "caja",
        "titulo": "La fórmula de la petición clara",
        "items": [
          "Lo que pasa + Lo que necesito + Pregunta directa.",
          "\"Estoy muy cansada hoy. Necesito que alguien haga la cena. ¿Puedes encargarte tú?\"",
          "\"Esta semana tengo mucho trabajo. Necesito ayuda con los niños el jueves. ¿Podrías recogerlos?\"",
          "\"Me siento sola con esto. Necesito hablar con alguien. ¿Tienes un rato para un café?\""
        ]
      }
    ]
  },
  {
    "n": 18,
    "etapa": 3,
    "titulo": "Recibir sin quedar en deuda",
    "min": 2,
    "cuenta": "Cuando mi tía me ayudó con dinero en un momento difícil, no dormí bien durante semanas. No porque me lo fuera a cobrar (ella me dijo claramente que era un regalo), sino porque yo sentía que le debía algo enorme y no sabía cómo pagarlo.",
    "practica": [
      "Piensa en algo que recibiste y que todavía sientes como una \"deuda\". Escríbele a esa persona un mensaje de gratitud sin promesas: solo agradece lo que te dio, sin ofrecer nada a cambio."
    ],
    "minima": "Cuando hoy recibas algo, en lugar de pensar \"¿cómo se lo devuelvo?\", piensa solo: \"Qué bien se siente esto\". Disfrútalo un momento.",
    "frase": "Agradecer no es lo mismo que deber.",
    "apoyo": [
      {
        "tipo": "lista",
        "titulo": "Ejemplos de gratitud sin deuda",
        "items": [
          "\"Gracias por ayudarme la semana pasada. Me hizo mucho bien.\"",
          "\"No sabes lo que significó para mí que te quedaras conmigo. Gracias.\"",
          "\"Todavía pienso en lo que hiciste por mí. Gracias de corazón.\""
        ]
      }
    ]
  },
  {
    "n": 19,
    "etapa": 3,
    "titulo": "¿Quién te sostiene a ti?",
    "min": 3,
    "cuenta": "Cuando mi papá se enfermó, yo sostuve a toda la familia: los médicos, los trámites, el ánimo de mi mamá, las peleas entre hermanos. Un día, en el pasillo del hospital, me di cuenta de que no tenía a nadie a quien llamar para contarle cómo estaba yo.",
    "practica": [
      "Completa tu mapa de red en tu cuaderno. Después, elige a una persona del mapa y escríbele hoy, solo para saludar o para contarle cómo estás de verdad."
    ],
    "minima": "Solo escribe el nombre de una persona con la que te sientes tranquila. No tienes que escribirle hoy. Saber que está ahí ya es parte de tu red.",
    "frase": "Yo también merezco que me sostengan.",
    "apoyo": [
      {
        "tipo": "texto",
        "titulo": "Si sientes que no tienes a nadie",
        "items": [
          "Es más común de lo que crees, sobre todo para quienes han cuidado a todos. No es un fracaso: es un punto de partida.",
          "Piensa en personas con las que alguna vez te sentiste a gusto: una excompañera, una vecina, una prima lejana. Un grupo de la iglesia, del gimnasio o de mamás también puede ser un comienzo. Y un profesional de la salud mental también puede ser parte de tu red."
        ]
      }
    ]
  },
  {
    "n": 20,
    "etapa": 3,
    "titulo": "Pequeños placeres sin justificar",
    "min": 3,
    "cuenta": "Me encantan los girasoles. Siempre me han gustado. Pero durante años nunca me compré uno, porque me parecía un gasto innecesario. Un día pasé por un puesto de flores, vi un ramo y escuché la voz de siempre: \"No hace falta.\"",
    "practica": [
      "Haz tu lista de placeres pequeños en tu cuaderno (al menos 10). Hoy elige uno y date ese gusto, sin explicarle a nadie por qué."
    ],
    "minima": "Escribe solo tres cosas pequeñas que te gustan. Si te cuesta, piensa en qué disfrutabas antes de tener tantas responsabilidades.",
    "frase": "Lo disfruto porque me gusta, y eso basta.",
    "apoyo": [
      {
        "tipo": "lista",
        "titulo": "Ideas para empezar tu lista",
        "items": [
          "Tu bebida favorita, tomada despacio y caliente.",
          "Una canción que te encantaba a los 20 años, a todo volumen.",
          "Flores en la mesa, un perfume, una crema rica.",
          "Ver el atardecer, caminar sin rumbo, una siesta de domingo."
        ]
      },
      {
        "tipo": "cita",
        "texto": "No soy solo lo que hago por otros. También soy lo que me gusta."
      }
    ]
  },
  {
    "n": 21,
    "etapa": 3,
    "titulo": "De luchar a merecer",
    "min": 3,
    "cuenta": "Hoy, cuando miro hacia atrás, casi no reconozco a la mujer que comía de pie en su cocina. La que decía \"yo lo hago\" aunque se estuviera cayendo. La que lloraba en el baño para que nadie la viera.",
    "practica": [
      "Vuelve a tu respuesta del inicio: \"Si este cuaderno funcionara, ¿qué sería distinto en tu vida dentro de un mes?\" Léela y compárala con tu vida de hoy. Después, haz tu termómetro de llegada en las páginas finales de tu cuaderno."
    ],
    "minima": "Escribe una sola cosa que hoy haces distinto a cuando empezaste este cuaderno. Una sola. Eso ya es la prueba de tu cambio.",
    "frase": "Ya no sobrevivo, ahora recibo.",
    "apoyo": [
      {
        "tipo": "lista",
        "titulo": "Lo que ya sabes hacer",
        "items": [
          "Ver todo lo que cargas y separar lo tuyo de lo que no.",
          "Descansar antes de agotarte y protegerte con tres minutos al día.",
          "Decir un \"no\" amable y pedir ayuda de forma clara.",
          "Aceptar un cumplido, un favor o un regalo sin sentir deuda."
        ]
      }
    ]
  }
];
