import type { DefenseQuestion } from "@/components/Defense";
import type { Topic } from "@/lib/catalog";
import { CONTINUA } from "./continua";
import { ESPECIALES } from "./especiales";
import { MONOFASICO } from "./monofasico";
import { PARALELO } from "./paralelo";
import { REACTOR } from "./reactor";
import { TERMICO } from "./termico";
import { TRIFASICO } from "./trifasico";

/** Theory points asked in exams, by topic id (see `TOPICS` in `lib/catalog`). */
export const EXAM_THEORY: Record<Topic["id"], DefenseQuestion[]> = {
  reactor: REACTOR,
  monofasico: MONOFASICO,
  paralelo: PARALELO,
  trifasico: TRIFASICO,
  especiales: ESPECIALES,
  termico: TERMICO,
  continua: CONTINUA,
};

/** Route of the exam page of each topic. */
export const EXAM_SLUGS: Record<Topic["id"], string> = {
  reactor: "reactor",
  monofasico: "transformador-monofasico",
  paralelo: "transformadores-en-paralelo",
  trifasico: "transformadores-trifasicos",
  especiales: "conexiones-especiales",
  termico: "calentamiento-y-transitorios",
  continua: "maquinas-de-continua",
};

export const examHref = (id: Topic["id"]) => `/exams/${EXAM_SLUGS[id]}`;
