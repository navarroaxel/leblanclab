import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Calentamiento y transitorios",
  description:
    "Puntos teóricos de parciales y finales de calentamiento y transitorios, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="termico" />;
}
