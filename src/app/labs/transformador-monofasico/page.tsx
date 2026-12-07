import type { Metadata } from "next";
import { Defense } from "@/components/Defense";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { EquivalentCircuitDiagram } from "@/components/diagrams/EquivalentCircuit";
import { TestCircuitsDiagram } from "@/components/diagrams/TestCircuits";
import { TransformerPhasors } from "@/components/diagrams/TransformerPhasors";
import { EfficiencyFigure } from "@/components/diagrams/CurveFigures";

export const metadata: Metadata = {
  title: "TP 1 · Ensayo de un transformador monofásico",
  description:
    "Trabajo práctico 1 de Máquinas Eléctricas I: ensayos de vacío, cortocircuito y carga de un transformador monofásico, qué calcular en el informe y preguntas de la defensa.",
};

export default function Page() {
  return (
    <NotePage
      back={{ href: "/labs", label: "Labs" }}
      title="TP 1 · Ensayo de un transformador monofásico"
      intro="Se ensaya un transformador monofásico en vacío, en cortocircuito y con carga, y con eso se obtienen el circuito equivalente, el rendimiento y la regulación. Acá está qué se mide, cómo se calcula cada punto del informe y las preguntas de la defensa."
    >
      <NoteSection title="1 · Qué se hace en el laboratorio">
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>{String.raw`Vacío: se verifica la polaridad y se alimenta el lado de BT con 25, 50, 75, 100 y 115 % de $U_n$, con el secundario abierto. Se miran $U_1$, $I_0$, $P_0$ y $U_2$, y en el osciloscopio la forma de onda de $I_0$.`}</P>
          </li>
          <li>
            <P>{String.raw`Cortocircuito: se miden las resistencias de los dos arrollamientos en corriente continua y se alimenta el lado de AT, con la BT en cortocircuito, con 25, 50, 75, 100 y 125 % de $I_n$.`}</P>
          </li>
          <li>
            <P>{String.raw`Carga: con carga resistiva, inductiva y capacitiva se toman tensiones, corrientes y potencias de ambos lados con 25, 50, 75, 100 y 120 % de $I_n$.`}</P>
          </li>
        </ul>
        <TestCircuitsDiagram kind="open" />
        <TestCircuitsDiagram kind="short" />
      </NoteSection>

      <NoteSection title="2 · Vacío: qué se calcula">
        <P>{String.raw`Para cada tensión, descontando el consumo propio de voltímetros y vatímetro:`}</P>
        <Eq
          tex="G_p=\frac{P_{fe}}{U_1^2}\qquad Y_0=\frac{I_0}{U_1}\qquad B_m=\sqrt{Y_0^2-G_p^2}\qquad\cos\varphi_0=\frac{P_{fe}}{U_1 I_0}\qquad a=\frac{U_1}{U_2}"
          n="1"
        />
        <Eq tex="I_p=I_0\cos\varphi_0\qquad I_m=I_0\sin\varphi_0" n="2" />
        <P>{String.raw`Se pide la tabla resumen con todos los puntos, la relación de transformación promedio, y $I_p$, $I_m$ a tensión nominal en valores absolutos y relativos.`}</P>
        <EquivalentCircuitDiagram output="open" />
        <Callout title="Cómo justificar las curvas">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`$P_{fe}$ crece aproximadamente con $U^2$ (las pérdidas por corrientes parásitas van con $(fB)^2$ y la inducción $B$ es proporcional a la tensión). Por eso $G_p=P_{fe}/U^2$ queda casi constante.`}</P>
            </li>
            <li>
              <P>{String.raw`$I_0$ crece más que la tensión cuando el hierro empieza a saturar, y $B_m$ cae porque la reactancia de magnetización $X_m$ baja con la saturación.`}</P>
            </li>
            <li>
              <P>{String.raw`Con la tensión fija, si sube la frecuencia baja la inducción ($B\propto U/f$): las pérdidas por corrientes parásitas no cambian y las de histéresis bajan. Con la tensión de red constante, entonces, a más frecuencia hay menos pérdidas en el hierro.`}</P>
            </li>
          </ul>
        </Callout>
        <P>{String.raw`Forma de onda. La tensión senoidal impone un flujo senoidal, pero la curva $B$–$H$ no es lineal, así que la corriente que lo produce sale deformada (con tercera armónica). Para dibujarla punto a punto se toma, para cada instante, el flujo y se lee la corriente en la curva de magnetización. La tensión del secundario no se deforma porque la induce el flujo ($e=N\,d\Phi/dt$), que sí es senoidal.`}</P>
        <P>{String.raw`Por qué se desprecian $r_e$ y $x_e$ en vacío: la corriente de vacío es un pequeño porcentaje de $I_n$, y su caída en la impedancia serie es despreciable frente a la tensión.`}</P>
        <TryIt href="/simulators/transformador-monofasico">
          Calcular los parámetros desde el ensayo
        </TryIt>
      </NoteSection>

      <NoteSection title="3 · Cortocircuito: qué se calcula">
        <Eq
          tex="Z_{cc}=\frac{U_{cc}}{I_{cc}}\qquad R_{cc}=\frac{P_{cc}}{I_{cc}^2}\qquad X_{cc}=\sqrt{Z_{cc}^2-R_{cc}^2}\qquad\cos\varphi_{cc}=\frac{P_{cc}}{U_{cc}I_{cc}}"
          n="3"
        />
        <P>{String.raw`Después se separan la resistencia y la reactancia entre primario y secundario (con las resistencias medidas en continua y la relación de transformación) y se llevan las resistencias a 75 °C. Para el cobre:`}</P>
        <Eq tex="R_{75}=R_t\,\frac{234{,}5+75}{234{,}5+t}" n="4" />
        <P>{String.raw`Las pérdidas adicionales son la diferencia entre las de cortocircuito y las Joule calculadas con las resistencias en continua: $P_{ad}=P_{cc}-R_{dc,1}I_1^2-R_{dc,2}I_2^2$. Al llevarlas a 75 °C van en sentido contrario a las Joule: las Joule suben con la temperatura y las adicionales (corrientes parásitas en los conductores) bajan, porque dependen de $1/\rho$. Por eso $P_{cc}(75)=P_{j}(75)+P_{ad}(75)$ y no el producto simple de $P_{cc}$ por el factor de la ecuación (4).`}</P>
        <Callout title="Curvas del cortocircuito">
          <P>{String.raw`$Z_{cc}$, $R_{cc}$, $X_{cc}$ y $\cos\varphi_{cc}$ salen casi constantes con la corriente: el circuito es lineal y se cumple la ley de Ohm. En consecuencia $U_{cc}$ crece en línea recta con $I_{cc}$ y $P_{cc}$ crece con $I_{cc}^2$.`}</P>
        </Callout>
        <P>{String.raw`Si el ensayo se hizo con una corriente $I_{med}$ distinta de $I_n$, la pérdida se corrige con $P_{cc}=P_{cc,med}\,(I_n/I_{med})^2$.`}</P>
        <EquivalentCircuitDiagram output="short" />
      </NoteSection>

      <NoteSection title="4 · Carga: rendimiento y regulación">
        <P>{String.raw`El ensayo directo da $\eta=P_2/P_1$, la regulación $\Delta=(U_{20}-U_2)/U_{20}$ y $\cos\varphi_1=P_1/(U_1I_1)$. El informe pide compararlos con los que salen de forma indirecta con los parámetros de vacío y cortocircuito, con $c=I_2/I_{2n}$:`}</P>
        <Eq
          tex="\eta=\frac{c\,S_n\cos\varphi_2}{c\,S_n\cos\varphi_2+P_0+c^2P_{cc}(75)}\qquad c_{\eta\,\max}=\sqrt{\frac{P_0}{P_{cc}(75)}}\qquad\eta_{\max}=\frac{c\,S_n\cos\varphi_2}{c\,S_n\cos\varphi_2+2P_0}"
          n="5"
        />
        <EfficiencyFigure />
        <P>{String.raw`Además se grafica la característica externa $U_2(I_2)$ para cada tipo de carga: baja con la inductiva y la resistiva y puede subir con la capacitiva.`}</P>
        <TransformerPhasors load="inductive" />
        <TransformerPhasors load="capacitive" />
      </NoteSection>

      <NoteSection title="5 · Circuitos equivalentes y fasoriales del informe">
        <P>{String.raw`El punto 4 del informe pide dibujar tres circuitos equivalentes con los parámetros en valores absolutos y relativos: exacto con transformador ideal, exacto referido al primario y aproximado referido al primario. Y el fasorial de cada caso a plena carga con $\cos\varphi=0{,}8$ inductivo, con el triángulo de caídas de tensión ampliado.`}</P>
        <EquivalentCircuitDiagram output="load" />
        <TryIt href="/notes/transformador-monofasico/regulacion-y-fasorial">
          Regulación y diagrama fasorial
        </TryIt>
      </NoteSection>

      <NoteSection title="6 · Preguntas de la defensa">
        <Defense
          items={[
            {
              question:
                "¿Qué ley se verifica con los datos del ensayo de cortocircuito a distintas corrientes?",
              answer: "La ley de Ohm.",
              why: String.raw`La tensión es proporcional a la corriente, $U_{cc}=Z_{cc}I_{cc}$, con $Z_{cc}$ constante. No es la primera ley de Kirchhoff ni la máxima transferencia de potencia.`,
            },
            {
              question:
                "¿Qué parámetros se obtienen del ensayo de cortocircuito?",
              answer: String.raw`$R_{cc}$, $X_{cc}$, $P_{cu}$ y $\cos\varphi_{cc}$.`,
              why: String.raw`Del vacío salen $G_p$, $B_m$, $P_{fe}$ y $\cos\varphi_0$. El rendimiento, la regulación y $\cos\varphi_1$ salen del ensayo con carga.`,
            },
            {
              question:
                "Se mide la resistencia en continua de un devanado a 22 °C y se la quiere llevar a 75 °C. ¿El valor nuevo es menor, igual o mayor?",
              answer: "Mayor.",
              why: String.raw`La resistividad del cobre crece con la temperatura: $R_{75}=R_{22}\,(234{,}5+75)/(234{,}5+22)$, aproximadamente 1,2 veces.`,
            },
            {
              question:
                "¿Qué pasa si se aplica al transformador una tensión mayor que la nominal?",
              answer: "La corriente de vacío crece hasta valores peligrosos.",
              why: String.raw`La inducción sube con la tensión y el hierro se satura, así que la corriente magnetizante crece mucho más que la tensión. No sube la potencia nominal.`,
            },
            {
              question:
                "¿Cuál es el factor de carga para el rendimiento máximo?",
              answer: String.raw`$c_{\eta\max}=\sqrt{P_0/P_{cc}(75)}$.`,
              why: String.raw`El rendimiento es máximo cuando las pérdidas en el hierro igualan a las del cobre, $P_0=c^2P_{cc}$. Se usa $P_{cc}$ a 75 °C.`,
            },
            {
              question: "¿De qué dependen las pérdidas en el cobre?",
              answer:
                "De la corriente que entrega el transformador y de la resistencia de los devanados.",
              why: String.raw`$P_{cu}=c^2P_{cc}$: crecen con el cuadrado de la corriente. No dependen de la calidad del cobre aparte de por su resistividad, ni de la relación de transformación.`,
            },
            {
              question: "¿De qué depende la fem inducida en el secundario?",
              answer: "Del número de espiras del secundario.",
              why: String.raw`$E_2=4{,}44\,f\,N_2\,\Phi_{\max}$: depende de la frecuencia, el flujo y las espiras del secundario, no de su corriente ni de la potencia nominal.`,
            },
            {
              question:
                "¿Qué parámetros se obtienen del ensayo con carga variable?",
              answer: String.raw`Rendimiento, regulación y $\cos\varphi_1$.`,
              why: "Son las magnitudes de funcionamiento. Los parámetros del circuito equivalente salen de los ensayos de vacío y de cortocircuito.",
            },
          ]}
        />
      </NoteSection>
    </NotePage>
  );
}
