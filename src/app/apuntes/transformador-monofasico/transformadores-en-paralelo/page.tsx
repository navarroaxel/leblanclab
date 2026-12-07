import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { ParallelCircuitDiagram } from "@/components/diagrams/ParallelCircuit";
import { ParallelPhasors } from "@/components/diagrams/ParallelPhasors";

export const metadata: Metadata = {
  title: "Transformadores en paralelo",
  description:
    "Condiciones de acoplamiento, reparto de corriente, corriente circulante y diagramas fasoriales de dos transformadores en paralelo.",
};

export default function Page() {
  return (
    <NotePage
      title="Transformadores en paralelo"
      intro="Cuándo se pueden conectar dos transformadores en paralelo, cómo se reparte la carga y cómo se dibuja el diagrama fasorial en los casos que piden los parciales."
    >
      <NoteSection title="1 · Condiciones de acoplamiento">
        <P>{String.raw`Se conectan en paralelo los primarios entre sí y los secundarios entre sí. Para que funcione bien se pide:`}</P>
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>{String.raw`Misma polaridad y mismo grupo de conexión: si no, hay un cortocircuito entre las unidades. Es la condición que no se puede incumplir.`}</P>
          </li>
          <li>
            <P>{String.raw`Misma relación de transformación: si no, circula corriente entre ellas aun en vacío.`}</P>
          </li>
          <li>
            <P>{String.raw`Misma $u_{cc}$ en valores relativos: el reparto de carga queda proporcional a las potencias nominales.`}</P>
          </li>
          <li>
            <P>{String.raw`Mismo ángulo de cortocircuito ($x/r$ igual): las corrientes de las unidades quedan en fase y el total es la suma aritmética.`}</P>
          </li>
        </ul>
      </NoteSection>

      <NoteSection title="2 · Circuito equivalente">
        <P>{String.raw`Cada unidad se representa con su tensión en vacío $\underline{U}_{20}=\underline{U}_1/a$ en serie con su impedancia de cortocircuito $\underline{Z}=r_e+j\,x_e$ referida al secundario. Los secundarios quedan unidos en la carga, que ve la tensión $\underline{U}_2$:`}</P>
        <Eq
          tex="\underline{U}_2=\underline{U}_{20A}-\underline{Z}_A\,\underline{I}_A=\underline{U}_{20B}-\underline{Z}_B\,\underline{I}_B\qquad\underline{I}_2=\underline{I}_A+\underline{I}_B"
          n="1"
        />
        <P>{String.raw`Despejando las corrientes:`}</P>
        <Eq
          tex="\underline{I}_A=\frac{\underline{Z}_B\,\underline{I}_2+(\underline{U}_{20A}-\underline{U}_{20B})}{\underline{Z}_A+\underline{Z}_B}\qquad\underline{I}_B=\frac{\underline{Z}_A\,\underline{I}_2-(\underline{U}_{20A}-\underline{U}_{20B})}{\underline{Z}_A+\underline{Z}_B}"
          n="2"
        />
        <P>{String.raw`El primer término de cada una es el reparto de la carga y el segundo es la corriente circulante, que no depende de la carga.`}</P>
        <P>{String.raw`Circuito equivalente referido al secundario, con cada unidad como su tensión en vacío en serie con su impedancia:`}</P>
        <ParallelCircuitDiagram />
      </NoteSection>

      <NoteSection title="3 · Misma relación: reparto de la carga">
        <P>{String.raw`Si $a_A=a_B$ las tensiones en vacío son iguales y queda solo el primer término de (2):`}</P>
        <Eq
          tex="\underline{I}_A=\underline{I}_2\,\frac{\underline{Z}_B}{\underline{Z}_A+\underline{Z}_B}\qquad\underline{I}_B=\underline{I}_2\,\frac{\underline{Z}_A}{\underline{Z}_A+\underline{Z}_B}"
          n="3"
        />
        <P>{String.raw`Como las caídas $\underline{Z}_A\underline{I}_A$ y $\underline{Z}_B\underline{I}_B$ son iguales, y cada $Z$ es $u_{cc}$ por su impedancia base, los índices de carga $c=I/I_n$ quedan en proporción inversa a $u_{cc}$ cuando los ángulos coinciden:`}</P>
        <Eq tex="c_A\,u_{cc\,A}=c_B\,u_{cc\,B}" n="4" />
        <Callout title="Carga máxima del conjunto">
          <P>{String.raw`La unidad de menor $u_{cc}$ se llena primero. Si es la A ($u_{cc\,A}<u_{cc\,B}$), con $c_A=1$ resulta $c_B=u_{cc\,A}/u_{cc\,B}$ y la potencia máxima es $S_{max}=S_{nA}+S_{nB}\,u_{cc\,A}/u_{cc\,B}$, menor que $S_{nA}+S_{nB}$.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="4 · Mismo |Z|, distinto x/r (parcial 17/12/2024, carga R-C)">
        <P>{String.raw`Con $a_A=a_B$, $|Z_A|=|Z_B|$ y $x_A/r_A>x_B/r_B$, de (3) resulta $|I_A|=|I_B|$ pero con ángulos distintos. La unidad de más reactancia relativa (A) queda más atrasada que $I_2$ y la otra más adelantada, así que la suma geométrica es menor que la aritmética: el conjunto entrega menos de lo que dicen las placas.`}</P>
        <P>{String.raw`Para dibujar el diagrama con carga R-C:`}</P>
        <ol className="ml-5 list-decimal space-y-2">
          <li>
            <P>{String.raw`Se toma $\underline{U}_2$ como referencia y se dibuja $\underline{I}_2$ adelantada un ángulo $\varphi$ (carga capacitiva).`}</P>
          </li>
          <li>
            <P>{String.raw`Se descompone $\underline{I}_2$ en $\underline{I}_A$ (atrasada respecto de $\underline{I}_2$) e $\underline{I}_B$ (adelantada), de igual módulo, cerrando el paralelogramo.`}</P>
          </li>
          <li>
            <P>{String.raw`A $\underline{U}_2$ se le suma $r_A\underline{I}_A$ (en fase con $\underline{I}_A$) y $j\,x_A\underline{I}_A$ (a 90° adelante). Por la rama B, lo mismo con $r_B\underline{I}_B$ y $j\,x_B\underline{I}_B$.`}</P>
          </li>
          <li>
            <P>{String.raw`Los dos caminos terminan en el mismo punto, $\underline{U}_{20}=\underline{U}_1/a$, que es igual para las dos unidades porque $a_A=a_B$. Los triángulos de caídas se dibujan sin escala.`}</P>
          </li>
        </ol>
        <ParallelPhasors kind="sameRatio" />
      </NoteSection>

      <NoteSection title="5 · Distinta relación (parcial 23/12/2025, carga R-L)">
        <P>{String.raw`Con $\underline{Z}_A=\underline{Z}_B$ y $a_A<a_B$, resulta $U_{20A}>U_{20B}$. En vacío circula entre las unidades:`}</P>
        <Eq
          tex="\underline{I}_c=\frac{\underline{U}_{20A}-\underline{U}_{20B}}{\underline{Z}_A+\underline{Z}_B}"
          n="5"
        />
        <P>{String.raw`La corriente circulante atrasa respecto de la diferencia de tensiones un ángulo $\varphi_{cc}$, porque la impedancia es mayormente inductiva. Con carga, y por ser $\underline{Z}_A=\underline{Z}_B$, de (2):`}</P>
        <Eq
          tex="\underline{I}_A=\frac{\underline{I}_2}{2}+\underline{I}_c\qquad\underline{I}_B=\frac{\underline{I}_2}{2}-\underline{I}_c"
          n="6"
        />
        <P>{String.raw`Con carga R-L, $\underline{I}_c$ forma con $\underline{I}_2$ un ángulo menor a 90° (atrasan $\varphi_{cc}$ y $\varphi$ respecto de la tensión) y la unidad de mayor tensión en vacío, A, se carga más. Con carga R-C ese ángulo puede superar los 90° y entonces es B la más cargada. En el diagrama, las dos corrientes parten de $\underline{I}_2/2$ y se apartan $\pm\underline{I}_c$.`}</P>
        <Callout title="El efecto es grande">
          <P>{String.raw`Dos unidades de 100 kVA con la misma impedancia $Z=0{,}08\,\Omega$ (5 % en la base de la de 400 V) y relaciones 10000/416,7 V y 10000/400 V, una diferencia del 4 %. La corriente circulante en vacío es $16{,}67/0{,}16=104\,\mathrm{A}$, cerca del 42 % de la nominal, y solo por estar conectadas.`}</P>
        </Callout>
        <ParallelPhasors kind="differentRatio" />
        <TryIt href="/simuladores/transformadores-en-paralelo">
          Probar los dos casos en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
