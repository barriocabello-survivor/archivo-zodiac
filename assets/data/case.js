/* Espejo de ejecución de case.json (generado por scripts/sync-data.js). No editar a mano. Script clásico para abrir también vía file://. */
window.ARCHIVE_CASE = {
 "project": "ARCHIVO ZODIAC",
 "version": "0.4.5",
 "case": {
  "id": "AZ-001",
  "title": "THE CODE",
  "kicker": "A CRYPTOGRAPHIC INVESTIGATION",
  "tagline": "One case. One cipher. Every piece of evidence matters.",
  "reference": "CASE AZ-001 · Z408 · SAN FRANCISCO 1969"
 },
 "statusLabels": [
  {
   "id": "CONFIRMED",
   "meaning": "Establecido por el encargo del proyecto o por una fuente identificada."
  },
  {
   "id": "VERIFIED",
   "meaning": "Cotejado contra una fuente primaria o documental y registrado."
  },
  {
   "id": "PROVISIONAL",
   "meaning": "Marcador de trabajo; puede cambiar tras su revisión."
  },
  {
   "id": "PENDING",
   "meaning": "Todavía no incorporado ni cotejado."
  }
 ],
 "sections": [
  {
   "id": "open-the-case",
   "number": "01",
   "title": "OPEN THE CASE",
   "subtitle": "CASE BRIEFING",
   "accent": "#C28B45",
   "glyph": "◈",
   "focus": "Briefing y contexto",
   "contentStatus": "PROVISIONAL",
   "description": "Abre el expediente AZ-001: tu asignación, el contexto del caso con cada dato ligado a su fuente y las reglas para leer la evidencia.",
   "notice": "Briefing interactivo de cuatro pasos. Cada dato histórico lleva su etiqueta y su fuente; las fechas sin comprobar figuran como PENDING.",
   "scope": [
    {
     "status": "CONFIRMED",
     "text": "Identificador del caso: AZ-001 · Z408 · San Francisco 1969."
    },
    {
     "status": "CONFIRMED",
     "text": "Alcance: una investigación criptográfica y documental. No es un juego de terror ni la recreación de hechos violentos."
    },
    {
     "status": "PENDING",
     "text": "Contexto histórico y narrativa de apertura, solo con fuentes cotejadas."
    }
   ]
  },
  {
   "id": "documents",
   "number": "02",
   "title": "THE DOCUMENTS",
   "subtitle": "EVIDENCE ARCHIVE",
   "accent": "#D0B98D",
   "glyph": "▤",
   "focus": "Archivo documental",
   "contentStatus": "PROVISIONAL",
   "description": "Archivo documental de AZ-001: tres cartas del 31 de julio de 1969, la hoja de trabajo de los Harden y dos fuentes de referencia, con visor forense, fichas de procedencia y comparador.",
   "notice": "Reproducciones admitidas con el original aún sin identificar. Cada ficha indica qué está verificado y qué falta.",
   "scope": [
    {
     "status": "PENDING",
     "text": "Registro de documentos y fuentes primarias."
    },
    {
     "status": "PENDING",
     "text": "Cotejo de cada documento con su fuente y clasificación por estado."
    }
   ]
  },
  {
   "id": "cipher",
   "number": "03",
   "title": "THE CIPHER",
   "subtitle": "Z408 / SYMBOLS",
   "accent": "#C28B45",
   "glyph": "◈ ◌ ◇",
   "focus": "Criptograma Z408",
   "contentStatus": "PROVISIONAL",
   "description": "Examina las tres reproducciones de los fragmentos del Z408 y reconstruye su relación documental. Los glifos individuales siguen pendientes de cotejo.",
   "notice": "Recorrido guiado basado en las reproducciones AZ-D-001, AZ-D-002 y AZ-D-003. No se simula una transcripción histórica de los 408 glifos.",
   "scope": [
    {
     "status": "PROVISIONAL",
     "text": "Examen interactivo de las tres hojas de criptograma incluidas en el expediente."
    },
    {
     "status": "VERIFIED",
     "text": "Identificación del método de sustitución homofónica a partir de la bibliografía citada."
    },
    {
     "status": "PENDING",
     "text": "Transcripción cotejada de los 408 glifos individuales."
    }
   ],
   "inputs": [
    {
     "t": "Las tres partes del Z408, en las pág. 3 de AZ-D-001, AZ-D-002 y AZ-D-003",
     "link": "documents/AZ-D-001/3",
     "s": "PROVISIONAL"
    },
    {
     "t": "Reproducción de mayor resolución de cada parte",
     "s": "PENDING"
    },
    {
     "t": "Transcripción validada de los 408 símbolos",
     "s": "PENDING"
    }
   ]
  },
  {
   "id": "analysis",
   "number": "04",
   "title": "THE ANALYSIS",
   "subtitle": "PATTERNS & FREQUENCIES",
   "accent": "#8C9A9A",
   "glyph": "∿",
   "focus": "Patrones y frecuencias",
   "contentStatus": "PENDING",
   "description": "Interpreta los datos publicados sobre los símbolos del Z408 y comprende cómo funciona la sustitución homofónica.",
   "notice": "Actividad de interpretación de cifras atribuidas a Raddum y Sýs (2010). No se inventan frecuencias ni conteos de glifos.",
   "scope": [
    {
     "status": "VERIFIED",
     "text": "54 símbolos distintos según Raddum y Sýs (2010)."
    },
    {
     "status": "VERIFIED",
     "text": "La letra E se representa mediante siete símbolos de cifrado distintos, según la misma fuente."
    }
   ],
   "inputs": [
    {
     "t": "Reproducciones y fichas de THE DOCUMENTS",
     "link": "documents",
     "s": "PROVISIONAL"
    },
    {
     "t": "Notas e hipótesis del Notebook (ya disponible desde cualquier sección)",
     "s": "CONFIRMED"
    },
    {
     "t": "Herramientas de frecuencias, repeticiones y patrones",
     "s": "PENDING"
    }
   ]
  },
  {
   "id": "decoding",
   "number": "05",
   "title": "THE DECODING",
   "subtitle": "SOLUTION WORKBENCH",
   "accent": "#C28B45",
   "glyph": "⌗",
   "focus": "Descifrado",
   "contentStatus": "PENDING",
   "description": "Comprende el alcance de la solución histórica y decide cuándo consultar la hoja de trabajo asociada a Donald y Bettye Harden.",
   "notice": "La hoja AZ-D-004 está marcada como material con solución y puede consultarse voluntariamente.",
   "scope": [
    {
     "status": "PROVISIONAL",
     "text": "Consulta voluntaria de la reproducción de la hoja de trabajo AZ-D-004."
    },
    {
     "status": "CONFIRMED",
     "text": "Descifrar el mensaje no demuestra por sí solo la identidad de su autor."
    }
   ],
   "inputs": [
    {
     "t": "Solución histórica documentada: AZ-D-004 y AZ-R-001 (material con solución; solo se abre por decisión del jugador)",
     "link": "documents",
     "s": "PROVISIONAL"
    },
    {
     "t": "Banco de pruebas símbolo-letra y comparación con la solución",
     "s": "PENDING"
    }
   ]
  },
  {
   "id": "report",
   "number": "06",
   "title": "FINAL REPORT",
   "subtitle": "FINDINGS & LIMITS",
   "accent": "#803F38",
   "glyph": "▣",
   "focus": "Informe final",
   "contentStatus": "PENDING",
   "description": "Revisa el recorrido realizado, las fuentes consultadas, las notas y los límites de las conclusiones.",
   "notice": "El informe distingue el avance del jugador de los hechos establecidos por las fuentes.",
   "scope": [
    {
     "status": "CONFIRMED",
     "text": "El descifrado del Z408 no resuelve la identidad del Zodiac Killer."
    },
    {
     "status": "PROVISIONAL",
     "text": "Resumen de las actividades y documentos consultados por el jugador."
    }
   ],
   "inputs": [
    {
     "t": "Documentos abiertos, pruebas archivadas y notas (se registran desde ya)",
     "s": "CONFIRMED"
    },
    {
     "t": "Registro de si el jugador abrió material con solución",
     "s": "CONFIRMED"
    },
    {
     "t": "Generación del informe y sus conclusiones",
     "s": "PENDING"
    }
   ]
  }
 ],
 "objectives": [
  {
   "id": "briefing",
   "t": "Completa el briefing del caso",
   "go": "open-the-case"
  },
  {
   "id": "letters",
   "t": "Abre las tres cartas del 31 de julio de 1969",
   "go": "documents"
  },
  {
   "id": "zoom",
   "t": "Examina una página con el visor: zoom o filtros",
   "go": "documents/AZ-D-001/1"
  },
  {
   "id": "fiche",
   "t": "Consulta la ficha de procedencia de un documento",
   "go": "documents/AZ-D-001/1"
  },
  {
   "id": "compare",
   "t": "Compara dos documentos",
   "go": "documents/compare/AZ-D-001/AZ-D-002"
  },
  {
   "id": "note",
   "t": "Anota una observación o una hipótesis",
   "go": null
  },
  {
   "id": "collect",
   "t": "Archiva tres pruebas en tu expediente",
   "go": "documents"
  }
 ],
 "briefing": {
  "steps": [
   {
    "id": "assignment",
    "label": "ASIGNACIÓN",
    "title": "Tu asignación",
    "paras": [
     "Eres la investigadora o el investigador del expediente AZ-001. El caso tiene un único problema técnico: el criptograma Z408.",
     "Tu trabajo es observar los documentos, examinar los símbolos, buscar patrones y probar correspondencias hasta descifrarlo. Todo lo que hagas queda en tu expediente y alimentará tu informe final.",
     "Un límite fija el alcance: descifrar el Z408 no demuestra quién fue el autor ni resuelve la identidad del Zodiac Killer. Esta investigación no recrea ningún crimen."
    ]
   },
   {
    "id": "context",
    "label": "EL CASO",
    "title": "El caso en breve",
    "note": "Cada dato lleva su etiqueta y la fuente de la que sale. Si falta algo, figura como PENDING."
   },
   {
    "id": "rules",
    "label": "REGLAS",
    "title": "Cómo leer la evidencia"
   },
   {
    "id": "first",
    "label": "PRIMERA TAREA",
    "title": "Tu primera tarea"
   }
  ],
  "claims": [
   {
    "t": "A finales de los años sesenta y principios de los setenta, un autor que se hacía llamar Zodiac mantuvo en vilo el área de la bahía de San Francisco. Nunca fue capturado y su identidad no se ha establecido.",
    "s": "CONFIRMED",
    "refs": [
     [
      "AZ-R-001",
      "p. 75"
     ],
     [
      "AZ-R-002",
      ""
     ]
    ]
   },
   {
    "t": "El Z408 fue el primero de sus cuatro cifrados y el más largo: 408 símbolos, de los cuales 54 son distintos.",
    "s": "CONFIRMED",
    "refs": [
     [
      "AZ-R-001",
      "p. 76"
     ],
     [
      "AZ-R-002",
      ""
     ]
    ]
   },
   {
    "t": "El texto descifrado no revela la identidad del autor.",
    "s": "CONFIRMED",
    "refs": [
     [
      "AZ-R-001",
      "p. 76"
     ]
    ]
   }
  ],
  "timeline": [
   {
    "d": "31 jul 1969",
    "t": "Se envían tres cartas con las tres partes del Z408: al Vallejo Times-Herald, al San Francisco Chronicle y al San Francisco Examiner.",
    "s": "CONFIRMED",
    "refs": [
     [
      "AZ-D-001",
      ""
     ],
     [
      "AZ-D-002",
      ""
     ],
     [
      "AZ-D-003",
      ""
     ],
     [
      "AZ-R-001",
      "pp. 75-76"
     ]
    ],
    "pending": "Falta el matasellos de los sobres."
   },
   {
    "d": "Vie 1 ago 1969",
    "t": "Es el plazo que fijan las tres cartas para publicar el cifrado en primera página. Cada una añade una amenaza si no se publica.",
    "s": "VERIFIED",
    "refs": [
     [
      "AZ-D-001",
      "pág. 2"
     ],
     [
      "AZ-D-002",
      "pág. 1"
     ],
     [
      "AZ-D-003",
      "pág. 2"
     ]
    ],
    "pending": "Lectura sobre reproducciones; originales sin identificar."
   },
   {
    "d": "Fecha sin comprobar",
    "t": "Los tres periódicos publican las partes del cifrado.",
    "s": "CONFIRMED",
    "refs": [
     [
      "AZ-R-001",
      "p. 76"
     ],
     [
      "AZ-R-002",
      ""
     ]
    ],
    "pending": "Faltan las portadas con la fecha exacta."
   },
   {
    "d": "≈ una semana después",
    "t": "Donald y Bettye Harden contactan con el Chronicle con su solución.",
    "s": "CONFIRMED",
    "refs": [
     [
      "AZ-R-002",
      ""
     ],
     [
      "AZ-R-001",
      "p. 76"
     ]
    ],
    "pending": "Falta la fecha exacta."
   }
  ],
  "rules": [
   {
    "h": "Una afirmación de una carta no es un hecho.",
    "b": "Las cartas dicen cosas sobre sí mismas y sobre otros sucesos. Aquí se registran como afirmaciones del autor, nunca como hechos establecidos."
   },
   {
    "h": "Una reproducción no es el original.",
    "b": "Mira la ficha: de dónde sale la imagen, qué resolución tiene y qué se desconoce del original."
   },
   {
    "h": "Resolver el cifrado no identifica a su autor.",
    "b": "Descifrar el Z408 es un problema criptográfico. No dice quién lo escribió."
   }
  ]
 }
};
