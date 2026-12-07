import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { OpenDeltaScheme, VVPhasors } from "@/components/diagrams/VVDiagrams";

export const metadata: Metadata = {
  title: "Conexión V-V",
  description:
    "Triángulo abierto con dos transformadores monofásicos: tensiones, corrientes, potencia por unidad y carga máxima.",
};

export default function Page() {
  return (
    <NotePage
      title="Conexión V-V"
      intro="Cómo alimentar una carga trifásica con solo dos transformadores monofásicos, qué potencia necesita cada uno y cuánto se pierde respecto del triángulo completo."
    >
      <NoteSection title="1 · Cómo se conectan">
        <P>{String.raw`Se parte de un banco en triángulo y se retira un transformador. Los dos que quedan se conectan entre las fases A–B y B–C, tanto en el primario como en el secundario. La tensión de la tercera fase, entre C y A, aparece igual porque los fasores de las tres tensiones de línea suman cero:`}</P>
        <Eq
          tex="\underline{U}_{CA}=-\left(\underline{U}_{AB}+\underline{U}_{BC}\right)"
          n="1"
        />
        <P>{String.raw`El resultado son tres tensiones de línea equilibradas, de módulo $U$ y desfasadas $120^\circ$, aunque haya solo dos devanados. Es una solución habitual cuando la carga es provisoria o cuando falla una unidad de un banco en triángulo.`}</P>
        <OpenDeltaScheme />
      </NoteSection>

      <NoteSection title="2 · Potencia de cada transformador">
        <P>{String.raw`Cada devanado soporta la tensión de línea completa, y en V-V la corriente de línea circula por los devanados, no por una rama del triángulo. Para una carga trifásica $S$ a tensión de línea $U$:`}</P>
        <Eq
          tex="I=\frac{S}{\sqrt{3}\,U}\qquad S_u=U\,I=\frac{S}{\sqrt{3}}"
          n="2"
        />
        <P>{String.raw`Cada unidad debe ser de $S/\sqrt{3}=0{,}577\,S$. Entre las dos instalan $1{,}155\,S$ para entregar $S$, así que se aprovecha el $\sqrt{3}/2=86{,}6\,\%$ de la potencia instalada.`}</P>
        <Callout title="Por qué se desaprovecha">
          <P>{String.raw`Las dos unidades trabajan con ángulos $\varphi+30^\circ$ y $\varphi-30^\circ$ respecto de su tensión. Aun con $\cos\varphi=1$ una está a $30^\circ$ atrasada y la otra a $30^\circ$ adelantada: cada una entrega $S_u\cos30^\circ$ de potencia activa, no $S_u$.`}</P>
        </Callout>
        <Eq
          tex="P=S_u\left[\cos(\varphi+30^\circ)+\cos(\varphi-30^\circ)\right]=S\cos\varphi"
          n="3"
        />
        <VVPhasors />
      </NoteSection>

      <NoteSection title="3 · Carga máxima y ampliación">
        <P>{String.raw`Si las unidades son distintas, la que tiene menor potencia fija la corriente máxima de línea, porque las dos llevan la misma:`}</P>
        <Eq tex="S_{max,\,VV}=\sqrt{3}\,\min(S_{nA},S_{nB})" n="4" />
        <P>{String.raw`Al agregar un tercer transformador igual se cierra el triángulo. Cada unidad pasa a llevar solo la corriente de fase $I/\sqrt{3}$ y el banco entrega:`}</P>
        <Eq tex="S_{max,\,\Delta}=3\,S_n=\sqrt{3}\,S_{max,\,VV}" n="5" />
        <P>{String.raw`El triángulo completo carga un $73\,\%$ más que el V-V con las mismas dos unidades. Dicho al revés, el V-V entrega el $1/\sqrt{3}=57{,}7\,\%$ del triángulo.`}</P>
      </NoteSection>

      <NoteSection title="4 · Ejemplo: final 10/03/2021">
        <P>{String.raw`Instalación de 13,2/0,4 kV con una carga equilibrada en triángulo de 300 kVA, $\cos\varphi=1$, que se alimenta con dos monofásicos y que va a crecer.`}</P>
        <P>{String.raw`Conexión: V-V, como en la sección 1. Corriente de línea: $I=300000/(\sqrt{3}\cdot400)=433\,\mathrm{A}$.`}</P>
        <Eq tex="S_u=\frac{300}{\sqrt{3}}=173{,}2\,\mathrm{kVA}\quad\text{(cada uno, de 13,2/0,4 kV)}" />
        <P>{String.raw`Cada unidad entrega $173{,}2\cos30^\circ=150\,\mathrm{kW}$, que suman los $300\,\mathrm{kW}$ de la carga. Con un tercero igual:`}</P>
        <Eq tex="S_{max,\,\Delta}=3\cdot173{,}2=519{,}6\,\mathrm{kVA}" />
        <TryIt href="/simuladores/conexion-v-v">Probarlo en el simulador</TryIt>
      </NoteSection>
    </NotePage>
  );
}
