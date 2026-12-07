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
  ScottDiagram,
  ScottPhasors,
} from "@/components/diagrams/ScottDiagrams";

export const metadata: Metadata = {
  title: "Conexión Scott",
  description:
    "Conexión Scott de dos transformadores monofásicos: diagrama de conexiones, características, tensiones y corrientes con carga bifásica equilibrada.",
};

export default function Page() {
  return (
    <NotePage
      title="Conexión Scott"
      intro="Cómo se conectan dos transformadores monofásicos para pasar de un sistema trifásico a uno bifásico, qué características necesitan y cómo se reparten tensiones y corrientes."
    >
      <NoteSection title="1 · Diagrama de conexiones y características">
        <P>{String.raw`El transformador principal tiene el primario conectado entre dos líneas, B y C, y una toma central M en el punto medio. El transformador teaser tiene su primario entre esa toma M y la tercera línea, A. Los dos secundarios tienen las mismas vueltas $N_2$ y alimentan las dos fases de la carga bifásica.`}</P>
        <Callout title="Características de los transformadores">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`Principal: primario de $N_1$ vueltas para la tensión de línea $U_L$, con toma central (cada mitad, $U_L/2$).`}</P>
            </li>
            <li>
              <P>{String.raw`Teaser: primario de $\tfrac{\sqrt{3}}{2}N_1=0{,}866\,N_1$ vueltas, para $\tfrac{\sqrt{3}}{2}U_L$.`}</P>
            </li>
            <li>
              <P>{String.raw`Los dos secundarios, de $N_2$ vueltas y la misma tensión $U_2$. Relación del principal $a_1=N_1/N_2=U_L/U_2$.`}</P>
            </li>
          </ul>
        </Callout>
        <ScottDiagram />
      </NoteSection>

      <NoteSection title="2 · Tensiones">
        <P>{String.raw`Con secuencia positiva y la tensión de fase $\underline{U}_a$ como referencia:`}</P>
        <Eq
          tex="\underline{U}_{BC}=\underline{U}_b-\underline{U}_c=U_L\angle-90^\circ\qquad\underline{U}_{AM}=\underline{U}_a-\frac{\underline{U}_b+\underline{U}_c}{2}=\tfrac{3}{2}\underline{U}_a=\tfrac{\sqrt{3}}{2}U_L\angle0^\circ"
          n="1"
        />
        <P>{String.raw`Como $\underline{U}_b+\underline{U}_c=-\underline{U}_a$, el teaser recibe $1{,}5\,U_a=0{,}866\,U_L$, y adelanta $90^\circ$ al principal. Con las mismas vueltas secundarias, las dos tensiones de salida son iguales en módulo y están en cuadratura: un sistema bifásico.`}</P>
      </NoteSection>

      <NoteSection title="3 · Corrientes con carga bifásica equilibrada">
        <P>{String.raw`Cada fase entrega $\underline{I}_2$ con la misma impedancia, desfasadas $90^\circ$ como las tensiones. Por la relación de vueltas, las corrientes primarias del principal $I_M$ y del teaser $I_T$ son:`}</P>
        <Eq
          tex="I_M=\frac{I_2}{a_1}\qquad I_T=\frac{I_2}{\tfrac{\sqrt{3}}{2}\,a_1}=\frac{2}{\sqrt{3}}\,I_M=1{,}155\,I_M"
          n="2"
        />
        <P>{String.raw`La corriente del teaser entra por la línea A y se divide en dos mitades en la toma central, una hacia cada extremo del principal. Entonces:`}</P>
        <Eq
          tex="\underline{I}_A=\underline{I}_T\qquad\underline{I}_B=\underline{I}_M-\frac{\underline{I}_T}{2}\qquad\underline{I}_C=-\underline{I}_M-\frac{\underline{I}_T}{2}"
          n="3"
        />
        <P>{String.raw`$\underline{I}_M$ e $\underline{I}_T$ están en cuadratura, así que $|I_B|=|I_C|=\sqrt{I_M^2+I_T^2/4}=\tfrac{2}{\sqrt{3}}I_M=I_T=|I_A|$. Las tres corrientes de línea son iguales y están a $120^\circ$ entre sí: la carga bifásica equilibrada es una carga trifásica equilibrada.`}</P>
        <ScottPhasors />
      </NoteSection>

      <NoteSection title="4 · Potencias">
        <P>{String.raw`Para una potencia por fase $S_2=U_2I_2$ la potencia total es $S=2S_2=\sqrt{3}\,U_L\,I_L$, con $I_L=I_T$. Cada transformador maneja:`}</P>
        <Eq
          tex="S_M=U_L\,I_M=S_2\qquad S_T=\tfrac{\sqrt{3}}{2}U_L\cdot\tfrac{2}{\sqrt{3}}I_M=U_L\,I_M=S_2"
          n="4"
        />
        <P>{String.raw`Los dos tienen la misma potencia aparente, aunque el teaser tiene menos tensión y más corriente primaria. Si el factor de potencia de las dos fases es el mismo, la red trifásica ve ese mismo factor de potencia.`}</P>
        <Callout title="Una sola fase cargada">
          <P>{String.raw`Si solo la fase principal carga, es una carga monofásica entre B y C: $I_A=0$ e $I_B=-I_C$. Si solo carga el teaser, la corriente entra por A y vuelve repartida por B y C, mitad y mitad. En los dos casos el sistema trifásico queda desequilibrado.`}</P>
        </Callout>
        <TryIt href="/simuladores/conexion-scott">
          Ver el diagrama y los fasores en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
