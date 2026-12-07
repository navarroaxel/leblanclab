import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { TransformerPhasors } from "@/components/diagrams/TransformerPhasors";

export const metadata: Metadata = {
  title: "Regulación y diagrama fasorial",
  description:
    "Regulación de tensión exacta y aproximada, ángulo de máxima regulación y diagrama fasorial del transformador.",
};

export default function Page() {
  return (
    <NotePage
      title="Regulación y diagrama fasorial"
      intro="Cuánto cae la tensión del secundario al cargar el transformador, y cómo se ve en el diagrama fasorial."
    >
      <NoteSection title="1 · Diagrama fasorial">
        <P>{String.raw`Se toma la tensión de carga $U_2$ como referencia, en valores relativos y a $U_2=U_{2n}$. La corriente forma un ángulo $\varphi$ con ella: positivo si la carga es inductiva, negativo si es capacitiva. La tensión en vacío es la de carga más las caídas en la impedancia serie:`}</P>
        <Eq
          tex="\underline{U}_{20}=\underline{U}_2+(r_e+j\,x_e)\,\underline{I}_2"
          n="1"
        />
        <P>{String.raw`Con $\underline{U}_2=1$ e $\underline{I}_2=c\,(\cos\varphi-j\sin\varphi)$ queda la suma de dos caídas: $r_e\,c$ en fase con la corriente y $j\,x_e\,c$ adelantada $90^\circ$.`}</P>
        <P>{String.raw`Para dibujarlo, y justificar cada vector:`}</P>
        <ol className="ml-5 list-decimal space-y-2">
          <li>
            <P>{String.raw`Se traza $\underline{U}_2$ horizontal, como referencia.`}</P>
          </li>
          <li>
            <P>{String.raw`Se dibuja $\underline{I}_2$ con el ángulo $\varphi_2$ de la carga: atrasada si es inductiva, adelantada si es capacitiva.`}</P>
          </li>
          <li>
            <P>{String.raw`Desde la punta de $\underline{U}_2$ se suma la caída resistiva $r_e\underline{I}_2$, en fase con $\underline{I}_2$.`}</P>
          </li>
          <li>
            <P>{String.raw`Desde ahí se suma la caída reactiva $j\,x_e\underline{I}_2$, a $90^\circ$ adelante de $\underline{I}_2$.`}</P>
          </li>
          <li>
            <P>{String.raw`El vector del origen a esa punta es $\underline{U}_{20}=\underline{U}_1$, la tensión en vacío.`}</P>
          </li>
        </ol>
        <div className="space-y-6">
          <TransformerPhasors load="inductive" />
          <TransformerPhasors load="capacitive" />
        </div>
      </NoteSection>

      <NoteSection title="2 · Regulación exacta">
        <P>{String.raw`La regulación es lo que sube la tensión al pasar de carga a vacío, $\Delta=U_{20}-1$. Tomando el módulo de (1):`}</P>
        <Eq
          tex="\Delta=\sqrt{(r_e\,c+\cos\varphi)^{2}+(x_e\,c+\sin\varphi)^{2}}-1"
          n="2"
        />
        <P>{String.raw`Con carga inductiva ($\varphi>0$) $\Delta$ es positiva: la tensión cae al cargar. Con carga muy capacitiva puede ser negativa, y la tensión sube.`}</P>
      </NoteSection>

      <NoteSection title="3 · Regulación aproximada">
        <P>{String.raw`Como $r_e$ y $x_e$ son chicos, se puede desarrollar la raíz. Hasta el término de segundo orden:`}</P>
        <Eq
          tex="\Delta\approx c\,(r_e\cos\varphi+x_e\sin\varphi)+\frac{c^{2}}{2}\,(r_e\sin\varphi-x_e\cos\varphi)^{2}"
          n="3"
        />
        <P>{String.raw`El primer término solo ya da una buena estimación, y es el que se usa para cuentas rápidas.`}</P>
      </NoteSection>

      <NoteSection title="4 · Regulación máxima">
        <P>{String.raw`Para una carga $c$ dada, $\Delta$ es máxima cuando el ángulo de la carga es igual al de cortocircuito. Ahí la caída de impedancia queda en fase con $U_2$:`}</P>
        <Eq
          tex="\varphi=\varphi_{cc}=\arctan\frac{x_e}{r_e}\qquad\Longrightarrow\qquad\Delta_{max}\approx c\,u_{cc}"
          n="4"
        />
        <Callout title="Cota práctica">
          <P>{String.raw`Para cualquier $\cos\varphi$, $\Delta\le c\,u_{cc}$. A plena carga la regulación nunca supera $u_{cc}$.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="5 · Ejemplo: 500 kVA, 10000/1000 V">
        <P>{String.raw`Con $r_e=0{,}02504$ y $x_e=0{,}07598$, a plena carga ($c=1$) y $\cos\varphi=0{,}8$ inductivo ($\sin\varphi=0{,}6$):`}</P>
        <Eq tex="\Delta=\sqrt{(0{,}02504+0{,}8)^2+(0{,}07598+0{,}6)^2}-1=0{,}0666" />
        <P>{String.raw`Es decir 6,66 %. El primer término de (3) da 6,56 % y con el segundo término se llega a 6,67 %.`}</P>
        <P>{String.raw`El ángulo de cortocircuito es $\varphi_{cc}=\arctan(0{,}07598/0{,}02504)=71{,}8^\circ$ y la regulación máxima a plena carga es $\Delta_{max}\approx0{,}08$, es decir $u_{cc}=8\,\%$.`}</P>
        <TryIt href="/simuladores/transformador-monofasico">
          Mover cosφ y ver el fasorial
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
