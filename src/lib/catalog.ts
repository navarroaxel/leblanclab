/**
 * Catalog of study notes and simulators, grouped by subject. Both index pages
 * (and nothing else) read it, so a new page is added here once.
 *
 * The topics follow the subject matter of the course material, not the order
 * in which the pages were written.
 */

export type Kind = "apunte" | "simulador";

export interface Topic {
  id: string;
  title: string;
  /** one line under the heading */
  blurb: string;
}

export const TOPICS: Topic[] = [
  {
    id: "reactor",
    title: "Reactor",
    blurb:
      "Núcleo de hierro con entrehierro: corriente magnetizante y de pérdidas.",
  },
  {
    id: "monofasico",
    title: "Transformador monofásico",
    blurb: "Valores relativos, ensayos, rendimiento y regulación.",
  },
  {
    id: "paralelo",
    title: "Transformadores en paralelo",
    blurb: "Reparto de la carga y corriente circulante.",
  },
  {
    id: "trifasico",
    title: "Transformadores trifásicos",
    blurb: "Grupos de conexión, cargas desequilibradas y ensayos.",
  },
  {
    id: "especiales",
    title: "Conexiones y transformadores especiales",
    blurb: "Triángulo abierto, conexión Scott y autotransformador.",
  },
  {
    id: "termico",
    title: "Calentamiento y transitorios",
    blurb:
      "Sobreelevación de temperatura, cortocircuito brusco y conexión en vacío.",
  },
  {
    id: "continua",
    title: "Máquinas de corriente continua",
    blurb: "Motor, generador, autoexcitación y arrollamiento del inducido.",
  },
];

export interface Entry {
  kind: Kind;
  href: string;
  title: string;
  desc: string;
  topic: Topic["id"];
}

export const ENTRIES: Entry[] = [
  {
    kind: "apunte",
    href: "/notes/reactor-con-entrehierro",
    title: "Reactor con entrehierro",
    desc: "Fmm, corriente magnetizante y de pérdidas, fem y circuito equivalente.",
    topic: "reactor",
  },
  {
    kind: "simulador",
    href: "/simulators/reactor",
    title: "Reactor con entrehierro",
    desc: "Corriente magnetizante, de pérdidas y fem de un núcleo con entrehierro.",
    topic: "reactor",
  },
  {
    kind: "apunte",
    href: "/notes/transformador-monofasico/ensayos-y-circuito-equivalente",
    title: "Ensayos y circuito equivalente",
    desc: "Valores relativos, ensayo de vacío y de cortocircuito, parámetros del circuito aproximado.",
    topic: "monofasico",
  },
  {
    kind: "apunte",
    href: "/notes/transformador-monofasico/rendimiento-y-perdidas",
    title: "Rendimiento y pérdidas",
    desc: "Rendimiento vs. carga, condición de máximo y ejemplo numérico.",
    topic: "monofasico",
  },
  {
    kind: "apunte",
    href: "/notes/transformador-monofasico/regulacion-y-fasorial",
    title: "Regulación y diagrama fasorial",
    desc: "Regulación exacta y aproximada, ángulo de máxima regulación.",
    topic: "monofasico",
  },
  {
    kind: "apunte",
    href: "/notes/transformador-monofasico/temperatura-e-inversos",
    title: "Temperatura y problemas inversos",
    desc: "Corrección a 75 °C y obtención de P0 y Pcc desde rendimientos.",
    topic: "monofasico",
  },
  {
    kind: "simulador",
    href: "/simulators/transformador-monofasico",
    title: "Transformador monofásico",
    desc: "Ensayos → parámetros, regulación, rendimiento, fasorial.",
    topic: "monofasico",
  },
  {
    kind: "apunte",
    href: "/notes/transformador-monofasico/transformadores-en-paralelo",
    title: "Transformadores en paralelo",
    desc: "Condiciones, reparto de corriente, corriente circulante y fasoriales.",
    topic: "paralelo",
  },
  {
    kind: "simulador",
    href: "/simulators/transformadores-en-paralelo",
    title: "Transformadores en paralelo",
    desc: "Reparto de corriente, corriente circulante y fasorial de dos unidades.",
    topic: "paralelo",
  },
  {
    kind: "apunte",
    href: "/notes/transformador-trifasico/grupos-de-conexion",
    title: "Grupos de conexión y cargas desequilibradas",
    desc: "Índice horario, valores de fase y línea, fmm por columna y bobinados sobrecargados.",
    topic: "trifasico",
  },
  {
    kind: "apunte",
    href: "/notes/transformador-trifasico/banco-estrella-triangulo",
    title: "Banco estrella – triángulo en vacío",
    desc: "Tercera armónica, flujo y tensiones con el triángulo abierto y cerrado.",
    topic: "trifasico",
  },
  {
    kind: "apunte",
    href: "/notes/transformador-trifasico/parametros-del-circuito-equivalente",
    title: "Parámetros del circuito equivalente trifásico",
    desc: "Ensayos con dos vatímetros, valores relativos y absolutos, circuito referido a AT.",
    topic: "trifasico",
  },
  {
    kind: "simulador",
    href: "/simulators/trafo-trifasico",
    title: "Transformador trifásico",
    desc: "Grupos de conexión, índice horario y cargas desequilibradas.",
    topic: "trifasico",
  },
  {
    kind: "simulador",
    href: "/simulators/banco-estrella-triangulo",
    title: "Banco estrella – triángulo en vacío",
    desc: "Tercera armónica con el triángulo abierto y cerrado.",
    topic: "trifasico",
  },
  {
    kind: "simulador",
    href: "/simulators/parametros-trifasico",
    title: "Parámetros del trafo trifásico",
    desc: "Ensayos con dos vatímetros: valores relativos, absolutos y circuito equivalente.",
    topic: "trifasico",
  },
  {
    kind: "apunte",
    href: "/notes/conexion-v-v",
    title: "Conexión V-V",
    desc: "Triángulo abierto con dos monofásicos: potencia por unidad y carga máxima.",
    topic: "especiales",
  },
  {
    kind: "apunte",
    href: "/notes/autotransformador",
    title: "Autotransformador reductor",
    desc: "Fem, fmm, corrientes, tensiones y potencias; ventajas y desventajas.",
    topic: "especiales",
  },
  {
    kind: "apunte",
    href: "/notes/conexion-scott",
    title: "Conexión Scott",
    desc: "Diagrama, características, tensiones y corrientes de la conexión Scott.",
    topic: "especiales",
  },
  {
    kind: "simulador",
    href: "/simulators/conexion-v-v",
    title: "Conexión V-V",
    desc: "Potencia por unidad, carga máxima y ampliación a triángulo.",
    topic: "especiales",
  },
  {
    kind: "simulador",
    href: "/simulators/autotransformador",
    title: "Autotransformador",
    desc: "Reductor: corrientes, fem, potencia inducida y conductiva.",
    topic: "especiales",
  },
  {
    kind: "simulador",
    href: "/simulators/conexion-scott",
    title: "Conexión Scott",
    desc: "Trifásico a bifásico con dos monofásicos: corrientes y fasores.",
    topic: "especiales",
  },
  {
    kind: "apunte",
    href: "/notes/transformador-monofasico/calentamiento",
    title: "Calentamiento del transformador",
    desc: "θmax y τ, cómo se determinan y régimen de carga variable.",
    topic: "termico",
  },
  {
    kind: "apunte",
    href: "/notes/transformador-monofasico/transitorios",
    title: "Transitorios: cortocircuito y conexión en vacío",
    desc: "Ecuación diferencial, solución, τ, ángulo de cierre y flujo remanente.",
    topic: "termico",
  },
  {
    kind: "simulador",
    href: "/simulators/calentamiento",
    title: "Calentamiento",
    desc: "Sobreelevación de temperatura vs. tiempo para un régimen de carga arbitrario.",
    topic: "termico",
  },
  {
    kind: "simulador",
    href: "/simulators/transitorios",
    title: "Transitorios del transformador",
    desc: "Cortocircuito brusco y conexión en vacío con ángulo de cierre y flujo remanente.",
    topic: "termico",
  },
  {
    kind: "apunte",
    href: "/notes/maquinas-de-continua/motor-derivacion",
    title: "Motor de continua derivación",
    desc: "Ecuaciones, balance de potencias, par útil vs. electromagnético.",
    topic: "continua",
  },
  {
    kind: "apunte",
    href: "/notes/maquinas-de-continua/generador-y-autoexcitacion",
    title: "Generador compuesto y autoexcitación",
    desc: "Derivación larga y corta, curva de vacío y causas de no autoexcitación.",
    topic: "continua",
  },
  {
    kind: "apunte",
    href: "/notes/maquinas-de-continua/motor-serie-estabilidad",
    title: "Motor serie y estabilidad",
    desc: "Característica mecánica, embalamiento y condición de estabilidad con la carga.",
    topic: "continua",
  },
  {
    kind: "apunte",
    href: "/notes/maquinas-de-continua/caracteristicas-externas",
    title: "Características externas y reacción de armadura",
    desc: "Generador independiente, derivación y compuesto: por qué cae la tensión.",
    topic: "continua",
  },
  {
    kind: "apunte",
    href: "/notes/maquinas-de-continua/arrollamiento-inducido",
    title: "Arrollamiento del inducido imbricado",
    desc: "Desarrollo, escobillas, polaridad y circuito equivalente.",
    topic: "continua",
  },
  {
    kind: "simulador",
    href: "/simulators/maquinas-de-continua",
    title: "Máquinas de corriente continua",
    desc: "Motor derivación, generador compuesto, curva de vacío y autoexcitación.",
    topic: "continua",
  },
  {
    kind: "simulador",
    href: "/simulators/motor-serie",
    title: "Motor serie y estabilidad",
    desc: "Característica par-velocidad, puntos de equilibrio y estabilidad con la carga.",
    topic: "continua",
  },
  {
    kind: "simulador",
    href: "/simulators/arrollamiento-inducido",
    title: "Arrollamiento del inducido",
    desc: "Desarrollo imbricado simple: bobinas, delgas, escobillas y polaridades.",
    topic: "continua",
  },
  {
    kind: "simulador",
    href: "/simulators/caracteristicas-externas",
    title: "Características externas",
    desc: "Generador independiente, derivación y compuesto con reacción de armadura.",
    topic: "continua",
  },
];

/** Entries of one kind, grouped by topic in the order of TOPICS; empty topics are left out. */
export function entriesByTopic(kind: Kind) {
  return TOPICS.map((topic) => ({
    topic,
    entries: ENTRIES.filter((e) => e.kind === kind && e.topic === topic.id),
  })).filter((g) => g.entries.length > 0);
}

/** A laboratory practice (TP): the test done in the lab, the report and the oral defence. */
export interface Lab {
  href: string;
  number: number;
  title: string;
  desc: string;
}

export const LABS: Lab[] = [
  {
    href: "/labs/transformador-monofasico",
    number: 1,
    title: "Ensayo de un transformador monofásico",
    desc: "Vacío, cortocircuito y carga: parámetros, rendimiento y regulación.",
  },
  {
    href: "/labs/paralelo-oposicion-calentamiento",
    number: 2,
    title: "Paralelo, oposición y calentamiento",
    desc: "Reparto de carga entre dos unidades, ensayo de potencia nominal con poca energía y curva térmica.",
  },
  {
    href: "/labs/transformadores-trifasicos",
    number: 3,
    title: "Ensayo de transformadores trifásicos",
    desc: "Armónicas en vacío, cargas desequilibradas y cifra horaria de un banco.",
  },
  {
    href: "/labs/maquinas-de-continua",
    number: 4,
    title: "Ensayo de máquinas de corriente continua",
    desc: "Generador, grupo Ward-Leonard, motor serie y pérdidas.",
  },
];
