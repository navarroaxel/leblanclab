import type { Metadata } from "next";
import { ExamTopicPage } from "@/components/ExamTopicPage";

export const metadata: Metadata = {
  title: "Exámenes · Reactor",
  description:
    "Puntos teóricos de parciales y finales de reactor, con respuesta y razonamiento.",
};

export default function Page() {
  return <ExamTopicPage topic="reactor" />;
}
