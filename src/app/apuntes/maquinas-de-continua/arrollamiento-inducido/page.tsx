import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import {
  ArmatureEquivalentCircuit,
  ArmatureWindingFigure,
} from "@/components/diagrams/ArmatureFigures";

export const metadata: Metadata = {
  title: "Arrollamiento del inducido imbricado",
  description:
    "Cómo se desarrolla un arrollamiento imbricado simple de doble capa, dónde van las escobillas, qué polaridad tienen y cuál es el circuito equivalente.",
};

export default function Page() {
  return (
    <NotePage
      title="Arrollamiento del inducido imbricado"
      intro="El procedimiento del desarrollo rectangular: bobinas, delgas, polos, sentido de giro, escobillas, polaridad y circuito equivalente."
    >
      <NoteSection title="1 · Datos del arrollamiento">
        <P>{String.raw`En un arrollamiento de doble capa cada ranura aloja dos lados de bobina, uno arriba y otro abajo. Con $Z$ ranuras hay $Z$ bobinas y $Z$ delgas (una por bobina). El paso de bobina es diametral, un paso polar:`}</P>
        <Eq tex="y=\frac{Z}{2p}\ \text{ranuras}" n="1" />
        <P>{String.raw`La bobina $c$ tiene su lado superior en la ranura $c$ y su lado inferior en la ranura $c+y$, bajo el polo opuesto. En el imbricado simple progresivo, la bobina $c$ une la delga $c$ con la $c+1$.`}</P>
        <P>{String.raw`Ejemplo (final 10/03/2021): $Z=6$ ranuras, 2 polos, doble capa. $y=3$ ranuras y la bobina 1 va de la ranura 1 a la 4 y de la delga 1 a la 2.`}</P>
      </NoteSection>

      <NoteSection title="2 · Fem de cada lado y polaridad de las escobillas">
        <P>{String.raw`Se dibujan los polos sobre el desarrollo, con los lados de bobina bajo cada uno, y el sentido en que se mueven los conductores. La fem de cada conductor sale de la regla de la mano derecha $\vec e=(\vec v\times\vec B)\,l$: con los conductores moviéndose a la derecha, bajo un polo N apunta hacia el lado opuesto al colector, y bajo uno S, hacia el colector. Al invertir el sentido de giro o la polaridad, se invierten todas.`}</P>
        <P>{String.raw`Los dos lados de una bobina diametral quedan bajo polos opuestos, y sus fem se suman en el circuito de la bobina. Las bobinas con sus dos lados sobre el eje neutro tienen fem nula: son las que cortocircuitan las escobillas. Con escobillas del ancho de una delga, cada una toca las dos delgas de una de esas bobinas.`}</P>
        <Callout title="Cómo se ve cuál es el positivo">
          <P>{String.raw`Se recorre el colector sumando la fem de cada bobina, ($V_{c+1}-V_c=\pm e$ o 0). La escobilla en las delgas de mayor potencial es la positiva, y la de menor potencial es la negativa. Con $Z=6$, giro a la derecha y primer polo N, los potenciales de las delgas 1 a 6 son $0,\,0,\,1,\,2,\,2,\,1$ en unidades de $e$: la negativa queda en las delgas 1–2 y la positiva en las 4–5.`}</P>
        </Callout>
        <P>{String.raw`En el desarrollo, las escobillas quedan bajo el centro de los polos porque las delgas se dibujan alineadas con el eje de cada bobina. Físicamente están sobre el eje neutro geométrico.`}</P>
        <ArmatureWindingFigure />
      </NoteSection>

      <NoteSection title="3 · Circuito equivalente">
        <P>{String.raw`Entre una escobilla positiva y la siguiente negativa hay una rama de bobinas en serie. En el imbricado simple el número de ramas en paralelo es $2a=2p$, con $K/2a$ bobinas por rama. En el ejemplo son 2 ramas de 3 bobinas, 2 activas y 1 en conmutación, que va rotando.`}</P>
        <P>{String.raw`La fem generada resulta:`}</P>
        <Eq tex="E=\frac{p\,Z_c}{60\,a}\,\Phi\,n" n="2" />
        <P>{String.raw`con $Z_c$ el número total de conductores, $\Phi$ el flujo por polo y $n$ en rpm. Para $Z_c=12$, $p=a=1$, $\Phi=20\,\mathrm{mWb}$ y $1500\,\mathrm{rpm}$, $E=6\,\mathrm{V}$. En el equivalente: dos fuentes de esa fem $E$ con su resistencia $r_a'$ cada una, conectadas en paralelo entre las escobillas, y la resistencia del inducido es $r_a=r_a'/2$.`}</P>
        <ArmatureEquivalentCircuit />
        <TryIt href="/simuladores/arrollamiento-inducido">
          Ver el desarrollo y cambiar el sentido de giro
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
