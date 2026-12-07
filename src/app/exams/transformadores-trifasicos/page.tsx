import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Transformadores trifásicos",
  description:
    "Puntos teóricos de parciales y finales de transformadores trifásicos, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="trifasico" />;
}
