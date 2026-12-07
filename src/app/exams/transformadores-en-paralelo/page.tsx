import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Transformadores en paralelo",
  description:
    "Puntos teóricos de parciales y finales de transformadores en paralelo, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="paralelo" />;
}
