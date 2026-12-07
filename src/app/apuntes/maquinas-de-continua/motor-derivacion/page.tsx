import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { ShuntMotorCircuit } from "@/components/diagrams/DcCircuits";

export const metadata: Metadata = {
  title: "Motor de corriente continua derivación",
  description:
    "Ecuaciones, balance de potencias, par electromagnético y útil, y rendimiento del motor de excitación derivación.",
};

export default function Page() {
  return (
    <NotePage
      title="Motor de continua con excitación derivación"
      intro="Las ecuaciones del motor, cómo se reparten las potencias desde la red hasta el eje y qué diferencia hay entre el par electromagnético y el par útil."
    >
      <NoteSection title="1 · Circuito y ecuaciones">
        <P>{String.raw`En el motor derivación el campo se conecta en paralelo con la armadura, directamente a la tensión $U$. Por eso la corriente de excitación es constante si $U$ lo es:`}</P>
        <Eq tex="I_f=\frac{U}{r_f}\qquad I=I_a+I_f" n="1" />
        <P>{String.raw`La armadura es una fem en serie con su resistencia. Con $\Delta U_b$ la caída total en las escobillas:`}</P>
        <Eq tex="U=E+I_a\,r_a+\Delta U_b" n="2" />
        <P>{String.raw`La fem y el par electromagnético dependen del mismo producto $K\Phi$, que es constante mientras no cambie la excitación:`}</P>
        <Eq tex="E=K\Phi\,\Omega\qquad T_e=K\Phi\,I_a" n="3" />
        <P>{String.raw`Con $\Omega=2\pi n/60$ en rad/s. De (3), $E\,I_a=T_e\,\Omega$: la potencia electromagnética es lo que la fem entrega y también lo que el par mueve.`}</P>
        <ShuntMotorCircuit />
      </NoteSection>

      <NoteSection title="2 · Balance de potencias">
        <P>{String.raw`La potencia absorbida de la red se reduce en cada etapa hasta el eje:`}</P>
        <Eq
          tex="P_{in}=U\,I\;\xrightarrow{-\,U I_f\,-\,r_aI_a^{2}\,-\,\Delta U_b I_a}\;P_{em}=E\,I_a\;\xrightarrow{-\,P_{rot}\,-\,P_{ad}}\;P_{eje}"
          n="4"
        />
        <P>{String.raw`$P_{rot}$ son las pérdidas rotacionales (rozamiento, ventilación y hierro) y $P_{ad}$ las adicionales, que el enunciado suele dar como un porcentaje de la potencia nominal. El rendimiento es la potencia útil sobre la absorbida:`}</P>
        <Eq
          tex="\eta=\frac{P_{eje}}{P_{in}}=\frac{E\,I_a-P_{rot}-P_{ad}}{U\,I}"
          n="5"
        />
        <Callout title="No confundir T_e con el par útil">
          <P>{String.raw`$T_e=K\Phi\,I_a=P_{em}/\Omega$ incluye lo que después se pierde en rozamiento. El par que entrega el eje es $T=(P_{em}-P_{rot}-P_{ad})/\Omega$, menor. Si el enunciado pide "el par en la carga", es el útil.`}</P>
        </Callout>
        <P>{String.raw`Además, la corriente de línea $I$ es la que se mide en la red. La de armadura es $I_a=I-I_f$: si el enunciado da una, hay que mirar con cuidado de cuál habla.`}</P>
      </NoteSection>

      <NoteSection title="3 · Tensión reducida">
        <P>{String.raw`Si se baja la tensión de la armadura con la corriente de excitación constante, el flujo no cambia y $E\propto n$. Si además se mantiene la potencia electromagnética $P_{em}=E\,I_a$, despreciando $r_a$, la corriente y la velocidad quedan:`}</P>
        <Eq tex="I_a'=I_a\,\frac{U}{U'}\qquad n'=n\,\frac{U'}{U}" n="6" />
        <P>{String.raw`Con la tensión a la mitad, la corriente de armadura se duplica y la velocidad se reduce a la mitad. Con $r_a$ la cuenta exacta sale de la ecuación de segundo grado $r_a\,I_a'^{\,2}-U'\,I_a'+P_{em}=0$, y puede no tener solución si la caída en la armadura es grande, porque a esa tensión el motor no puede entregar esa potencia. Si en cambio se mantiene el par, $T=K\Phi\,I_a$ mantiene $I_a$ y solo baja la velocidad: es el control por tensión de armadura.`}</P>
      </NoteSection>

      <NoteSection title="4 · Ejemplo: parcial 02/12/2025, tema A">
        <P>{String.raw`Motor de 70 HP, $U=230\,\mathrm{V}$, $r_a=0{,}2\,\Omega$, $r_f=115\,\Omega$, $I_a=200\,\mathrm{A}$, $n=1200\,\mathrm{rpm}$, $P_{rot}=500\,\mathrm{W}$, sin pérdidas en escobillas.`}</P>
        <Eq tex="I_f=\frac{230}{115}=2\,\mathrm{A}\quad I=202\,\mathrm{A}\quad E=230-0{,}2\cdot200=190\,\mathrm{V}" />
        <Eq tex="P_{em}=190\cdot200=38000\,\mathrm{W}\qquad P_{eje}=38000-500=37500\,\mathrm{W}" />
        <P>{String.raw`Con $\Omega=2\pi\cdot1200/60=125{,}66\,\mathrm{rad/s}$ el par útil es $T=37500/125{,}66=298{,}4\,\mathrm{N{\cdot}m}$, mientras que $T_e=38000/125{,}66=302{,}4\,\mathrm{N{\cdot}m}$. El rendimiento es:`}</P>
        <Eq tex="\eta=\frac{37500}{230\cdot202}=\frac{37500}{46460}=80{,}7\,\%" />
      </NoteSection>

      <NoteSection title="5 · Ejemplo: parcial 03/12/2024, tema B">
        <P>{String.raw`Motor de 10 HP, $U=230\,\mathrm{V}$, $I=30\,\mathrm{A}$, $r_a=0{,}25\,\Omega$, $r_f=230\,\Omega$, 1 V de caída por escobilla, $P_{rot}=380\,\mathrm{W}$ y $P_{ad}=1\,\%$ de la nominal ($0{,}01\cdot7457=74{,}6\,\mathrm{W}$). Hay que calcular cada potencia y el rendimiento.`}</P>
        <Eq tex="I_f=1\,\mathrm{A}\quad I_a=29\,\mathrm{A}\quad E=230-0{,}25\cdot29-2=220{,}75\,\mathrm{V}" />
        <P>{String.raw`Potencias: $P_{in}=230\cdot30=6900\,\mathrm{W}$; excitación $230\,\mathrm{W}$; cobre de armadura $0{,}25\cdot29^2=210{,}25\,\mathrm{W}$; escobillas $2\cdot29=58\,\mathrm{W}$. Entonces $P_{em}=220{,}75\cdot29=6401{,}75\,\mathrm{W}$, que coincide con $6900-230-210{,}25-58$, y:`}</P>
        <Eq tex="P_{eje}=6401{,}75-380-74{,}6=5947{,}2\,\mathrm{W}\qquad\eta=\frac{5947{,}2}{6900}=86{,}2\,\%" />
        <TryIt href="/simuladores/maquinas-de-continua">
          Resolverlo en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
