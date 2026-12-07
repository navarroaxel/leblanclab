import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { TemperatureLossesFigure } from "@/components/diagrams/CurveFigures";

export const metadata: Metadata = {
  title: "Temperatura y problemas inversos",
  description:
    "Corrección de resistencias y pérdidas a 75 °C, y cómo obtener P0 y Pcc a partir de rendimientos conocidos.",
};

export default function Page() {
  return (
    <NotePage
      title="Temperatura y problemas inversos"
      intro="Dos tipos de ejercicio que aparecen seguido en los exámenes: llevar los ensayos a la temperatura de referencia, y recuperar las pérdidas a partir de rendimientos."
    >
      <NoteSection title="1 · Resistencia a temperatura de referencia">
        <P>{String.raw`La resistencia del conductor crece linealmente con la temperatura. Se refiere a $t_{ref}=75\,^\circ\mathrm{C}$ con la constante $K$ del material, 235 para el cobre y 225 para el aluminio:`}</P>
        <Eq tex="R_{75}=\frac{K+75}{K+t}\,R_t" n="1" />
        <P>{String.raw`Por ejemplo, 100 Ω medidos a 20 °C en cobre son $R_{75}=\frac{310}{255}\cdot100=121{,}5686\,\Omega$.`}</P>
      </NoteSection>

      <NoteSection title="2 · Pérdidas de cortocircuito a 75 °C">
        <P>{String.raw`$P_{cc}$ mezcla dos efectos. Las pérdidas Joule crecen con la temperatura, y las adicionales (corrientes parásitas) bajan. Hay que separarlas. Con las resistencias de los arrollamientos medidas a la temperatura del ensayo:`}</P>
        <Eq
          tex="P_{j,t}=r_{1t}\,I_1^{2}+r_{2t}\,(a\,I_1)^{2}\qquad P_{ad,t}=P_{cc,t}-P_{j,t}"
          n="2"
        />
        <Eq
          tex="P_{cc,75}=\frac{K+75}{K+t}\,P_{j,t}+\frac{K+t}{K+75}\,P_{ad,t}"
          n="3"
        />
        <P>{String.raw`La reactancia no depende de la temperatura, así que $u_{Xcc}$ se mantiene y solo cambia la parte resistiva: $u_{Rcc,75}=P_{cc,75}/S_n$ y $u_{cc,75}=\sqrt{u_{Rcc,75}^{2}+u_{Xcc}^{2}}$.`}</P>
        <TemperatureLossesFigure />
        <Callout title="Chequeo de consistencia">
          <P>{String.raw`$P_{ad,t}$ sale como una diferencia de números parecidos. Si da negativa, los datos son inconsistentes: las pérdidas Joule calculadas superan a $P_{cc}$.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="3 · Inverso 1: rendimiento máximo conocido">
        <P>{String.raw`Si se conoce $\eta_{max}$, la carga $c$ a la que ocurre y el $\cos\varphi$, de (3) del apunte de rendimiento se despeja $P_0$, y como en ese punto $P_{Cu}=P_{Fe}$ también sale $P_{cc}$:`}</P>
        <Eq
          tex="p_0=\frac{c\cos\varphi}{2}\left(\frac{1}{\eta_{max}}-1\right)\qquad p_{cc}=\frac{p_0}{c^{2}}"
          n="4"
        />
        <P>{String.raw`Ejemplo (parcial del 23/12/2025, tema B): 500 kVA, $\eta_{max}=97\,\%$ a $c=0{,}75$ con $\cos\varphi=1$. Resulta $p_0=1{,}160\,\%$ y $p_{cc}=2{,}062\,\%$, es decir $P_0=5{,}80\,\mathrm{kW}$ y $P_{cc}=10{,}31\,\mathrm{kW}$. Con $u_{cc}=10\,\%$ se obtiene $u_{Xcc}=9{,}785\,\%$.`}</P>
      </NoteSection>

      <NoteSection title="4 · Inverso 2: dos rendimientos conocidos">
        <P>{String.raw`Si se dan dos puntos $(c_1,\eta_1)$ y $(c_2,\eta_2)$, cada uno aporta una ecuación lineal en $p_0$ y $p_{cc}$. La pérdida relativa en cada punto es:`}</P>
        <Eq
          tex="L_i=c_i\cos\varphi_i\left(\frac{1}{\eta_i}-1\right)=p_0+c_i^{2}\,p_{cc}"
          n="5"
        />
        <P>{String.raw`Restando las dos ecuaciones se despeja primero $p_{cc}$ y después $p_0$:`}</P>
        <Eq
          tex="p_{cc}=\frac{L_1-L_2}{c_1^{2}-c_2^{2}}\qquad p_0=L_1-c_1^{2}\,p_{cc}"
          n="6"
        />
        <Callout title="Evitar el error clásico">
          <P>{String.raw`Hay que usar la carga $c_i$ y el $\cos\varphi_i$ de cada punto. Si un dato viene en potencia de salida, primero se lo pasa a $c_i=P_i/(S_n\cos\varphi_i)$.`}</P>
        </Callout>
        <TryIt href="/simuladores/transformador-monofasico">
          Resolver los dos casos en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
