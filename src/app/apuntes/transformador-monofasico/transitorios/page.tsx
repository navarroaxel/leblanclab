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
  InrushFigure,
  ShortCircuitFigure,
} from "@/components/diagrams/CurveFigures";

export const metadata: Metadata = {
  title: "Transitorios: cortocircuito y conexión en vacío",
  description:
    "Circuito equivalente, ecuación diferencial y solución del cortocircuito brusco y de la conexión en vacío del transformador, con las condiciones más favorable y más desfavorable.",
};

export default function Page() {
  return (
    <NotePage
      title="Transitorios: cortocircuito y conexión en vacío"
      intro="Los dos transitorios que se piden en los teóricos: por qué la corriente tiene una componente que decae, de qué depende y cuándo es peor."
    >
      <NoteSection title="1 · Cortocircuito brusco">
        <P>{String.raw`Con el secundario en cortocircuito la tensión sobre la rama de magnetización es casi nula, así que el transformador se reduce a su impedancia serie $r_e+jx_e$ ($L=x_e/\omega$). Se aplica la tensión $u=\sqrt{2}\,U\sin(\omega t+\alpha)$, donde $\alpha$ es el ángulo de la tensión cuando ocurre el cortocircuito. Ecuación del circuito:`}</P>
        <Eq
          tex="\sqrt{2}\,U\sin(\omega t+\alpha)=r_e\,i+L\,\frac{di}{dt}"
          n="1"
        />
        <P>{String.raw`Es una ecuación lineal de primer orden. Su solución es la suma de una particular (el régimen permanente) y de la homogénea (el transitorio), con $i(0)=0$ porque la corriente en una inductancia no puede saltar:`}</P>
        <Eq
          tex="i(t)=\underbrace{\sqrt{2}\,I_{cc}\sin(\omega t+\alpha-\varphi_{cc})}_{\text{permanente}}\;-\;\underbrace{\sqrt{2}\,I_{cc}\sin(\alpha-\varphi_{cc})\,e^{-t/\tau}}_{\text{aperiódica}}"
          n="2"
        />
        <P>{String.raw`con $I_{cc}=U/Z_{cc}=I_n/u_{cc}$ el valor eficaz de régimen, $\varphi_{cc}=\arctan(x_e/r_e)$ y la constante de tiempo:`}</P>
        <Eq
          tex="\tau=\frac{L}{r_e}=\frac{x_e}{\omega\,r_e}=\frac{\tan\varphi_{cc}}{\omega}"
          n="3"
        />
        <Callout title="Condición más favorable y más desfavorable">
          <P>{String.raw`Más favorable: $\alpha=\varphi_{cc}$, el seno de la parte aperiódica es cero. La corriente arranca directamente en régimen permanente y no pasa de $\sqrt{2}\,I_{cc}$.`}</P>
          <P>{String.raw`Más desfavorable: $\alpha=\varphi_{cc}\mp90^\circ$, la aperiódica parte con el máximo valor $\sqrt{2}\,I_{cc}$. Como $\varphi_{cc}$ ronda $70^\circ$–$85^\circ$, ocurre con la tensión cerca de cero. Medio ciclo después se suman la permanente y la aperiódica casi sin decaer y el primer pico se acerca al doble.`}</P>
        </Callout>
        <P>{String.raw`El primer pico se expresa con el factor de pico $\kappa$, entre 1 y 2, que crece cuando $r_e/x_e$ baja. Una aproximación habitual (IEC 60909) es:`}</P>
        <Eq
          tex="i_{max}=\kappa\,\sqrt{2}\,I_{cc}\qquad\kappa\approx1{,}02+0{,}98\,e^{-3\,r_e/x_e}"
          n="4"
        />
        <P>{String.raw`Como las fuerzas electrodinámicas sobre los arrollamientos son proporcionales a $i^2$, es el pico, y no el valor eficaz, el que fija el esfuerzo mecánico.`}</P>
        <P>{String.raw`Ejemplo: 500 kVA con $u_{cc}=8\,\%$, $u_{Rcc}=2{,}5\,\%$. $I_{cc}=12{,}5\,I_n$, $\varphi_{cc}=71{,}8^\circ$ y $\tau=9{,}66\,\mathrm{ms}$. Si el cortocircuito ocurre con $\alpha=\varphi_{cc}$, el pico es $\sqrt{2}\cdot12{,}5=17{,}7\,I_n$. Con $\alpha=\varphi_{cc}-90^\circ$ el primer pico llega a $24{,}1\,I_n$, a los $9{,}6\,\mathrm{ms}$, con $\kappa=1{,}36$.`}</P>
        <ShortCircuitFigure />
        <TryIt href="/simuladores/transitorios">
          Mover el ángulo de cierre en el simulador
        </TryIt>
      </NoteSection>

      <NoteSection title="2 · Conexión en vacío">
        <P>{String.raw`Al conectar el primario con el secundario abierto, el circuito es la resistencia del bobinado en serie con la rama de magnetización, que es alineal. Conviene plantearlo con el flujo concatenado $\lambda=N\,\phi$:`}</P>
        <Eq
          tex="\sqrt{2}\,U\sin(\omega t+\alpha)=R\,i+\frac{d\lambda}{dt}"
          n="5"
        />
        <P>{String.raw`Si se desprecia $R\,i$, que es chico, se integra directamente. El flujo parte de un valor inicial, el flujo remanente $\lambda_r$, y vale:`}</P>
        <Eq
          tex="\lambda(t)=-\lambda_m\cos(\omega t+\alpha)+\underbrace{\lambda_m\cos\alpha+\lambda_r}_{\text{componente continua}}\qquad\lambda_m=\frac{\sqrt{2}\,U}{\omega}"
          n="6"
        />
        <P>{String.raw`La parte alterna es el flujo de régimen, de amplitud $\lambda_m$. La componente continua aparece porque el flujo no puede saltar: para que $\lambda(0)=\lambda_r$ hace falta ese término. Con $R$ la continua decae con $\tau=L/R$, con $L$ la inductancia de magnetización. Como $L$ es grande, $\tau$ es de muchos ciclos o segundos.`}</P>
        <Callout title="Condición más desfavorable">
          <P>{String.raw`El flujo máximo es $\lambda_m\,(1+|\cos\alpha+\lambda_r/\lambda_m|)$. Es máximo con $\alpha=0$ (tensión nula al conectar) y flujo remanente $\lambda_r$ del mismo signo que el primer semiciclo: llega a $2\lambda_m+\lambda_r$.`}</P>
          <P>{String.raw`Más favorable: $\alpha=90^\circ$ (tensión máxima) y $\lambda_r=0$: la continua es cero y el flujo arranca directamente en régimen.`}</P>
        </Callout>
        <P>{String.raw`El núcleo trabaja cerca del codo de saturación en régimen. Con el flujo duplicado entra en saturación profunda, donde la inductancia cae a un valor parecido al del aire. La corriente de magnetización se obtiene entrando con el flujo a la curva $\lambda(i)$: casi cero mientras $\lambda<\lambda_{codo}$ y muy grande cuando lo supera. Resultan pulsos de corriente en un solo sentido, una vez por ciclo, cada vez que el flujo pasa el codo.`}</P>
        <P>{String.raw`Por eso la corriente de conexión (inrush) puede llegar a varias veces la nominal y a cientos de veces la corriente de vacío de régimen, aunque dure poco. Decae a medida que $R\,i$ va reduciendo la componente continua del flujo.`}</P>
        <P>{String.raw`Ejemplo ilustrativo del simulador: $I_0=2\,\%$, codo en $1{,}2$ pu, $L_{sat}=0{,}3$ pu, $R=1\,\%$. Conectando con $\alpha=0$ y $\lambda_r=0{,}8$ el flujo sin saturar llegaría a $2{,}8$ pu; con saturación llega a $2{,}75$ pu y la corriente a $5{,}2\,I_n$, unas 184 veces la de régimen.`}</P>
        <InrushFigure />
      </NoteSection>
    </NotePage>
  );
}
