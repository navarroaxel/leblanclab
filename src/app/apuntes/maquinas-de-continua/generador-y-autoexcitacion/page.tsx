import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { SelfExcitationFigure } from "@/components/diagrams/CurveFigures";
import { CompoundGeneratorCircuit } from "@/components/diagrams/DcCircuits";

export const metadata: Metadata = {
  title: "Generador compuesto y autoexcitación",
  description:
    "Fem del generador compuesto en derivación larga y corta, curva de vacío, autoexcitación del generador derivación y dimensionado de la excitación.",
};

export default function Page() {
  return (
    <NotePage
      title="Generador compuesto y autoexcitación"
      intro="Cómo se calcula la fem de un generador con campo serie y derivación, y por qué un generador derivación se autoexcita, o no, a partir de la curva de vacío."
    >
      <NoteSection title="1 · Generador compuesto">
        <P>{String.raw`Tiene dos devanados de campo: derivación ($r_d$) y serie ($r_s$). Según dónde se conecte el de derivación hay dos variantes. Con $\Delta U_b$ la caída total en escobillas, $U$ la tensión en bornes e $I$ la corriente de carga:`}</P>
        <P>{String.raw`Derivación larga: el campo derivación ve $U$ y el serie lleva la corriente de armadura.`}</P>
        <Eq
          tex="I_{fd}=\frac{U}{r_d}\quad I_a=I+I_{fd}\quad E=U+I_a\,(r_a+r_s)+\Delta U_b"
          n="1"
        />
        <P>{String.raw`Derivación corta: el serie lleva la corriente de carga y el campo derivación ve la tensión en bornes más la caída en el serie.`}</P>
        <Eq
          tex="I_{fd}=\frac{U+I\,r_s}{r_d}\quad I_a=I+I_{fd}\quad E=U+I\,r_s+I_a\,r_a+\Delta U_b"
          n="2"
        />
        <P>{String.raw`Que el campo serie sume o reste flujo (aditivo o diferencial) no cambia estas ecuaciones de tensión. Cambia la fem que se genera para una misma corriente de excitación y, con eso, la característica externa.`}</P>
        <P>{String.raw`Ejemplo (ejercicio resuelto 4): $50\,\mathrm{kW}$, $250\,\mathrm{V}$ ($I=200\,\mathrm{A}$), $r_a=0{,}06$, $r_s=0{,}04$, $r_d=125\,\Omega$, 2 V en escobillas. En larga, $I_a=200+2=202\,\mathrm{A}$ y $E=250+202\cdot0{,}10+2=272{,}2\,\mathrm{V}$. En corta, $I_{fd}=(250+8)/125=2{,}064\,\mathrm{A}$, $I_a=202{,}064\,\mathrm{A}$ y $E=250+8+12{,}12+2=272{,}12\,\mathrm{V}$.`}</P>
        <div className="space-y-8">
          <CompoundGeneratorCircuit kind="long" />
          <CompoundGeneratorCircuit kind="short" />
        </div>
      </NoteSection>

      <NoteSection title="2 · Curva de vacío">
        <P>{String.raw`Es la fem inducida en función de la excitación, medida a velocidad constante y sin carga. Parte de un valor chico, la fem remanente, y se curva por saturación del hierro. A otra velocidad $n$ la curva se escala, porque a flujo constante:`}</P>
        <Eq tex="E_n=E_{n_0}\,\frac{n}{n_0}" n="3" />
      </NoteSection>

      <NoteSection title="3 · Autoexcitación del generador derivación">
        <P>{String.raw`El campo derivación se alimenta de la propia tensión generada. Con el remanente, la armadura genera una pequeña $E_{rem}$ que hace circular una corriente $I_f$ por el campo. Si esa corriente refuerza el flujo, $E$ crece, circula más corriente y así sucesivamente, hasta que se estabiliza donde la recta del circuito de campo corta la curva:`}</P>
        <Eq tex="E(I_f)=R\,I_f\qquad R=r_f+r_a+R_{reg}" n="4" />
        <P>{String.raw`La recta de pendiente $R$ pasa por el origen. El punto de trabajo es la primera intersección con la curva a la derecha del remanente. Si se aumenta $R$ con el reóstato de campo, la intersección baja y la tensión cae. Hay una resistencia crítica $R_{crit}$, la pendiente de la parte lineal de la curva, por encima de la cual la recta sale por debajo de toda la curva y la tensión se queda en el remanente.`}</P>
        <Callout title="Por qué una máquina no se autoexcita">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`No hay flujo remanente (sin $E_{rem}$ no arranca): se resuelve excitándola un momento desde una fuente externa.`}</P>
            </li>
            <li>
              <P>{String.raw`El campo está conectado al revés respecto del remanente: la corriente que crea $E_{rem}$ debilita el flujo en lugar de reforzarlo. Se corrige invirtiendo las conexiones del campo.`}</P>
            </li>
            <li>
              <P>{String.raw`La resistencia del circuito de campo supera la crítica ($R>R_{crit}$).`}</P>
            </li>
            <li>
              <P>{String.raw`La velocidad es menor que la crítica: la curva escala con $n$ y la recta queda por encima de ella.`}</P>
            </li>
            <li>
              <P>{String.raw`El circuito de campo está abierto, o hay una carga muy pesada conectada que baja la tensión.`}</P>
            </li>
          </ul>
        </Callout>
        <SelfExcitationFigure />
        <TryIt href="/simuladores/maquinas-de-continua">
          Mover R y la velocidad en el simulador
        </TryIt>
      </NoteSection>

      <NoteSection title="4 · Dimensionado de la excitación (ejercicio 5)">
        <P>{String.raw`Un motor desarrolla $T_e=150\,\mathrm{N{\cdot}m}$ con $I_a=50\,\mathrm{A}$ a $1000\,\mathrm{rpm}$ y $400\,\mathrm{V}$. La curva de vacío a 1000 rpm da $E=250,\,300,\,325\,\mathrm{V}$ para $N_fI_f=1500,\,3000,\,6000\,\mathrm{A{\cdot}v}$.`}</P>
        <Eq tex="K\Phi=\frac{T_e}{I_a}=3\,\mathrm{V{\cdot}s}\qquad E=K\Phi\,\Omega=3\cdot104{,}72=314{,}16\,\mathrm{V}" />
        <P>{String.raw`Interpolando entre $3000$ y $6000$, esa fem corresponde a $N_fI_f\approx4700\,\mathrm{A{\cdot}v}$.`}</P>
        <Eq tex="\text{derivación }(N_f=1000):\ I_f=4{,}7\,\mathrm{A},\ R=\frac{400}{4{,}7}=85{,}1\,\Omega\qquad\text{serie:}\ N_s=\frac{4700}{50}=94\ \text{espiras}" />
      </NoteSection>
    </NotePage>
  );
}
