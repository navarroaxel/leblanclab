import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Transformador monofásico",
  description:
    "Puntos teóricos de parciales y finales de transformador monofásico, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="monofasico" />;
}
