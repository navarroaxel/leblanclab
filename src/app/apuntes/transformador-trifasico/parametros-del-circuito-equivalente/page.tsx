import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { TestCircuitsDiagram } from "@/components/diagrams/TestCircuits";
import { EquivalentCircuitDiagram } from "@/components/diagrams/EquivalentCircuit";

export const metadata: Metadata = {
  title: "Parámetros del circuito equivalente trifásico",
  description:
    "Ensayos de vacío y cortocircuito de un transformador trifásico: circuitos con instrumentos, condiciones de medición, parámetros relativos y absolutos y circuito equivalente referido a AT.",
};

export default function Page() {
  return (
    <NotePage
      title="Parámetros del circuito equivalente trifásico"
      intro="Cómo se obtienen los parámetros del circuito equivalente de un transformador trifásico con los ensayos de vacío y de cortocircuito, y cómo se interpretan las mediciones de línea."
    >
      <NoteSection title="1 · Circuitos de ensayo e instrumentos">
        <P>{String.raw`Los dos ensayos se hacen con las tres fases alimentadas, midiendo valores de línea. En cada ensayo se usan un voltímetro (tensión de línea), un amperímetro (corriente de línea) y dos vatímetros con el método de Aron. El vatímetro $W_1$ mide la corriente de la línea R con la tensión R–T, y $W_2$ la corriente de S con la tensión S–T. La potencia total y la reactiva son:`}</P>
        <Eq
          tex="P=W_1+W_2\qquad Q=\sqrt{3}\,(W_1-W_2)\qquad\tan\varphi=\frac{\sqrt{3}\,(W_1-W_2)}{W_1+W_2}"
          n="1"
        />
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>{String.raw`Vacío: se alimenta un lado con tensión nominal y el otro queda abierto. Se miden $U_0$, $I_0$ y $P_0$.`}</P>
          </li>
          <li>
            <P>{String.raw`Cortocircuito: se cierra en cortocircuito un lado y se alimenta el otro con tensión reducida, la necesaria para que circule la corriente nominal. Se miden $U_{cc}$, $I_{cc}$ y $P_{cc}$.`}</P>
          </li>
        </ul>
        <P>{String.raw`En el circuito equivalente por fase, cada ensayo deja activa una sola parte: el de vacío (secundario abierto) la rama de magnetización, y el de cortocircuito (secundario cerrado) la impedancia serie.`}</P>
        <div className="grid gap-6 md:grid-cols-2">
          <EquivalentCircuitDiagram output="open" />
          <EquivalentCircuitDiagram output="short" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <TestCircuitsDiagram kind="open" />
          <TestCircuitsDiagram kind="short" />
        </div>
      </NoteSection>

      <NoteSection title="2 · Condiciones de medición">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>{String.raw`Vacío a tensión nominal, senoidal y de frecuencia nominal: las pérdidas en el hierro dependen del cuadrado de la tensión y la corriente de vacío no es lineal con ella. Se alimenta normalmente por BT, que es más cómodo para medir y más seguro.`}</P>
          </li>
          <li>
            <P>{String.raw`Cortocircuito a corriente nominal (o cerca, corrigiendo con $P\propto I^2$ y $U\propto I$), alimentando por AT, donde la corriente es menor. Con tensión reducida, el hierro casi no pierde: $P_{cc}$ son pérdidas en el cobre. Se hace rápido para que los bobinados no se calienten, y después se refiere a la temperatura de referencia (75 °C).`}</P>
          </li>
          <li>
            <P>{String.raw`En vacío el factor de potencia es muy bajo, y conviene usar vatímetros de bajo $\cos\varphi$. Las lecturas de los dos vatímetros pueden tener signo distinto.`}</P>
          </li>
        </ul>
      </NoteSection>

      <NoteSection title="3 · Deducción de los parámetros">
        <P>{String.raw`Un trifásico equilibrado se estudia por fase con su estrella equivalente: potencia $S_n/3$, tensión $U_L/\sqrt{3}$ y la corriente de línea. En valores relativos, que no dependen de cómo estén conectados los bobinados:`}</P>
        <Eq
          tex="i_0=\frac{I_0}{I_n}\quad G_p=p_0=\frac{P_0}{S_n}\quad B_m=\sqrt{i_0^{2}-G_p^{2}}\quad\cos\varphi_0=\frac{P_0}{\sqrt{3}\,U_0\,I_0}"
          n="2"
        />
        <Eq
          tex="u_{cc}=\frac{U_{cc}}{U_n}\quad u_{Rcc}=r_e=\frac{P_{cc}}{S_n}\quad u_{Xcc}=x_e=\sqrt{u_{cc}^{2}-u_{Rcc}^{2}}"
          n="3"
        />
        <P>{String.raw`En valores absolutos, por fase de la estrella equivalente, con la potencia total medida $P_0$ y $Q_0=\sqrt{S_0^2-P_0^2}$ y la corriente nominal de línea $I_n$:`}</P>
        <Eq
          tex="R_p=\frac{U_L^{2}}{P_0}\quad X_m=\frac{U_L^{2}}{Q_0}\qquad r_e=\frac{P_{cc}}{3\,I_n^{2}}\quad x_e=\sqrt{\left(\frac{U_{cc}}{\sqrt{3}\,I_n}\right)^{2}-r_e^{2}}"
          n="4"
        />
        <P>{String.raw`También salen multiplicando los relativos por la impedancia base $Z_b=U_L^2/S_n$ del lado de referencia. Para pasar de un lado al otro se multiplica por el cuadrado de la relación de tensiones de línea.`}</P>
        <Callout title="Si el bobinado es un triángulo">
          <P>{String.raw`Los valores de (4) son por fase de la estrella equivalente. Un bobinado real conectado en triángulo, que tiene la tensión de línea y $I_L/\sqrt{3}$, tiene una impedancia tres veces mayor.`}</P>
        </Callout>
        <Callout title="Cuidado con el lado">
          <P>{String.raw`Hay que llevar las mediciones a valores nominales del lado donde se hicieron: una tensión de vacío medida en BT se compara con la tensión nominal de BT, y un cortocircuito medido en AT, con la nominal de AT.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="4 · Circuito equivalente referido a AT">
        <P>{String.raw`El circuito aproximado por fase lleva la rama de magnetización en los bornes de entrada y la impedancia serie $r_e+jx_e$ referida a AT:`}</P>
        <Eq
          tex="\underline{U}_1\ \text{—}\ \underbrace{(r_e+j\,x_e)}_{\text{serie}}\ \text{—}\ \underline{U}'_2\qquad\text{con}\ R_p\parallel jX_m\ \text{en }\underline{U}_1"
          n="5"
        />
        <P>{String.raw`Ejemplo (parcial 19/12/2023): 100 kVA, 400/6600 V, vacío a 400 V con 1250 W y cortocircuito de 314 V con 1600 W a $I_n$. Tomando el cortocircuito en el lado de 6600 V: $p_0=1250/100000=1{,}25\,\%$, $u_{Rcc}=1{,}6\,\%$, $u_{cc}=314/6600=4{,}76\,\%$ y $u_{Xcc}=\sqrt{4{,}76^2-1{,}6^2}=4{,}48\,\%$. Con $Z_b=6600^2/100000=435{,}6\,\Omega$: $r_e=6{,}97\,\Omega$ y $x_e=19{,}5\,\Omega$ referidos a 6600 V, y $R_p=400^2/1250=128\,\Omega$ en el lado de 400 V.`}</P>
        <EquivalentCircuitDiagram output="load" />
        <TryIt href="/simuladores/parametros-trifasico">
          Calcularlo con las mediciones en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
