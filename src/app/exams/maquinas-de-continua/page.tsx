import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Máquinas de corriente continua",
  description:
    "Puntos teóricos de parciales y finales de máquinas de corriente continua, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="continua" />;
}
