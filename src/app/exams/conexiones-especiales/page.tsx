import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Conexiones y transformadores especiales",
  description:
    "Puntos teóricos de parciales y finales de conexiones y transformadores especiales, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="especiales" />;
}
