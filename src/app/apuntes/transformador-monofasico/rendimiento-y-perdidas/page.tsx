import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { EfficiencyFigure } from "@/components/diagrams/CurveFigures";

export const metadata: Metadata = {
  title: "Rendimiento y pérdidas",
  description:
    "Rendimiento del transformador en función del índice de carga, condición de rendimiento máximo y ejemplo numérico.",
};

export default function Page() {
  return (
    <NotePage
      title="Rendimiento y pérdidas"
      intro="Cómo varía el rendimiento con la carga, en qué punto es máximo y por qué ese punto es el de pérdidas iguales."
    >
      <NoteSection title="1 · Rendimiento">
        <P>{String.raw`Con $c=I_2/I_{2n}$ el índice de carga y $\varphi$ el ángulo de la carga, la potencia entregada es $c\,S_n\cos\varphi$. Las pérdidas son las del hierro, fijas, y las del cobre, que crecen con $c^2$. En valores relativos a $S_n$:`}</P>
        <Eq
          tex="\eta=\frac{c\cos\varphi}{c\cos\varphi+p_0+c^{2}\,p_{cc}}"
          n="1"
        />
        <P>{String.raw`Acá $p_0=P_0/S_n$ y $p_{cc}=P_{cc}/S_n$, con $P_{cc}$ medida a corriente nominal. Para un $\cos\varphi$ fijo, $\eta$ vale cero sin carga, sube, pasa por un máximo y baja cuando las pérdidas en el cobre empiezan a pesar.`}</P>
      </NoteSection>

      <NoteSection title="2 · Rendimiento máximo">
        <P>{String.raw`Derivando $\eta$ respecto de $c$ e igualando a cero, el máximo se da cuando las pérdidas variables igualan a las fijas:`}</P>
        <Eq
          tex="c_{\eta max}=\sqrt{\frac{P_0}{P_{cc}}}\qquad\Longleftrightarrow\qquad P_{Cu}=P_{Fe}"
          n="2"
        />
        <P>{String.raw`En ese punto las pérdidas totales son $2P_0$, y el rendimiento es:`}</P>
        <Eq tex="\eta_{max}=\frac{c\cos\varphi}{c\cos\varphi+2\,p_0}" n="3" />
        <Callout title="El máximo no depende del factor de potencia">
          <P>{String.raw`$c_{\eta max}$ sale solo de $P_0$ y $P_{cc}$. El $\cos\varphi$ cambia el valor de $\eta_{max}$, pero no la carga a la que ocurre.`}</P>
        </Callout>
        <EfficiencyFigure />
      </NoteSection>

      <NoteSection title="3 · Ejemplo: 500 kVA, 10000/1000 V">
        <P>{String.raw`Con $P_0=8013\,\mathrm{W}$ y $P_{cc}=12520\,\mathrm{W}$:`}</P>
        <Eq tex="c_{\eta max}=\sqrt{\frac{8013}{12520}}=0{,}800" />
        <P>{String.raw`A esa carga, con $\cos\varphi=1$, las pérdidas en el cobre son $0{,}8^2\cdot 12520=8013\,\mathrm{W}$, iguales a las del hierro. Entonces:`}</P>
        <Eq tex="\eta_{max}=\frac{400000}{400000+2\cdot 8013}=0{,}9615" />
        <P>{String.raw`El rendimiento máximo es 96,15 %. A plena carga ($c=1$) con el mismo $\cos\varphi$ sería $500000/(500000+8013+12520)=96{,}06\,\%$, algo menor.`}</P>
        <TryIt href="/simuladores/transformador-monofasico">
          Ver las curvas en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
