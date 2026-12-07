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
import {
  ExternalCharacteristicsFigure,
  SelfExcitationFigure,
  SeriesMotorFigure,
} from "@/components/diagrams/CurveFigures";
import {
  CompoundGeneratorCircuit,
  ShuntMotorCircuit,
} from "@/components/diagrams/DcCircuits";

export const metadata: Metadata = {
  title: "TP 4 · Ensayo de máquinas de corriente continua",
  description:
    "Trabajo práctico 4 de Máquinas Eléctricas I: generador de corriente continua, grupo Ward-Leonard, motor serie y pérdidas, qué calcular en el informe y preguntas de la defensa.",
};

export default function Page() {
  return (
    <NotePage
      back={{ href: "/labs", label: "Labs" }}
      title="TP 4 · Ensayo de máquinas de corriente continua"
      intro="Se determinan los parámetros de una máquina de corriente continua con ensayos indirectos, y los resultados se comparan con los de ensayos directos. Acá está qué se hace con el generador, el grupo Ward-Leonard y el motor serie, y las preguntas de la defensa, que además incluyen la corrección de la potencia de cortocircuito de un transformador trifásico y las reglas de seguridad."
    >
      <NoteSection title="1 · Qué se hace en el laboratorio">
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>{String.raw`Generador con excitación independiente: característica de vacío $E=f(I_f)$ a velocidad constante (cinco puntos entre 0 y 80 % de $U_n$ y siete entre 80 y 130 %), efecto de invertir el giro o la excitación, crecimiento transitorio de la tensión y característica externa $U=f(I_a)$.`}</P>
          </li>
          <li>
            <P>{String.raw`Generador derivación y compuestos: autoexcitación, inversión de polaridad y característica externa para cada conexión (derivación, compuesta aditiva y diferencial), todas en un mismo gráfico.`}</P>
          </li>
          <li>
            <P>{String.raw`Grupo Ward-Leonard (generador accionado por un motor asincrónico que alimenta a un motor de continua): arranque, inversión de giro, frenado por recuperación y las curvas $n=f(U_{motor})$ y $n=f(I_f)$ en vacío.`}</P>
          </li>
          <li>
            <P>{String.raw`Motor serie: arranque con resistor, característica de magnetización en carga y constante voltimétrica $K=E/n$, y las características de velocidad, par, mecánica y rendimiento con 100 % de $U_n$, con 50 % de $U_n$, con resistor serie y con resistor en paralelo.`}</P>
          </li>
          <li>
            <P>{String.raw`Pérdidas: cobre del inducido, escobillas y hierro.`}</P>
          </li>
        </ul>
        <P>{String.raw`Relaciones de corrientes que se usan en todo el trabajo: generador derivación $I_a=I+I_f$; motor derivación $I=I_a+I_f$; motor serie $I=I_a=I_s$.`}</P>
      </NoteSection>

      <NoteSection title="2 · Generador: vacío, autoexcitación y característica externa">
        <P>{String.raw`La característica de vacío se levanta con velocidad constante y es la misma curva de magnetización del hierro. En un generador derivación la tensión crece sola hasta donde la curva corta a la recta de la resistencia del circuito de excitación ($U=R_f I_f$): esa es la autoexcitación, y necesita flujo remanente y que la resistencia esté por debajo de la crítica.`}</P>
        <SelfExcitationFigure />
        <P>{String.raw`Para invertir la polaridad de la tensión de un generador derivación hay que invertir el sentido de giro y también la conexión del circuito de excitación. Con solo una de las dos cosas el campo creado se opone al remanente y la máquina no se excita.`}</P>
        <CompoundGeneratorCircuit kind="long" />
        <ExternalCharacteristicsFigure />
        <Callout title="Cómo reconocer la característica externa">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`Excitación independiente: baja poco, por la caída en $r_a$ y la reacción de armadura.`}</P>
            </li>
            <li>
              <P>{String.raw`Derivación: baja más, porque al caer la tensión baja también la excitación. Pasado un máximo de corriente, la curva se dobla hacia atrás y tensión y corriente caen juntas.`}</P>
            </li>
            <li>
              <P>{String.raw`Compuesta aditiva: el campo serie refuerza al derivación, y la curva queda casi plana o incluso sube.`}</P>
            </li>
            <li>
              <P>{String.raw`Compuesta diferencial: el campo serie se opone y la tensión cae muy rápido.`}</P>
            </li>
          </ul>
        </Callout>
        <TryIt href="/simulators/caracteristicas-externas">
          Simulador de características externas
        </TryIt>
        <TryIt href="/notes/maquinas-de-continua/generador-y-autoexcitacion">
          Apunte de generador y autoexcitación
        </TryIt>
      </NoteSection>

      <NoteSection title="3 · Grupo Ward-Leonard y regulación de velocidad">
        <P>{String.raw`En el motor de continua $n\approx(U-r_aI_a)/(K\Phi)$, y de ahí salen los métodos de regulación. Variar la tensión aplicada a la armadura da una variación lineal de la velocidad, y es lo que hace el grupo Ward-Leonard al regular la excitación del generador. Debilitar el campo del motor aumenta la velocidad por encima de la base, y un resistor en el inducido la reduce a costa de pérdidas.`}</P>
        <ShuntMotorCircuit />
        <P>{String.raw`En el frenado por recuperación se baja la tensión del generador por debajo de la fem del motor: la corriente de armadura del motor se invierte, el motor pasa a funcionar como generador y devuelve la energía cinética a la red a través del grupo.`}</P>
        <P>{String.raw`Para invertir el giro del motor se invierte la conexión de la armadura o la de la excitación, con la máquina detenida, pero no las dos. Si se abre el circuito de excitación de un motor derivación en marcha, el flujo cae al remanente y la velocidad sube de forma peligrosa.`}</P>
        <TryIt href="/notes/maquinas-de-continua/motor-derivacion">
          Apunte del motor derivación
        </TryIt>
        <TryIt href="/simulators/maquinas-de-continua">
          Simulador de máquinas de continua
        </TryIt>
      </NoteSection>

      <NoteSection title="4 · Motor serie">
        <P>{String.raw`Con el hierro sin saturar, el flujo es proporcional a la corriente y el par crece con el cuadrado de la corriente del inducido: $T=kI_a^2$. La velocidad baja al aumentar la carga y, sin carga, la corriente cae, el flujo desaparece y el motor se embala. Por eso no se arranca ni se opera sin carga acoplada.`}</P>
        <Eq tex="n=\frac{U-(r_a+r_s)I_a}{K\,I_a}\qquad T=k\,I_a^2" n="1" />
        <P>{String.raw`El informe pide, para cada condición (100 % de $U_n$, 50 % de $U_n$, resistor serie y resistor en paralelo), las curvas de velocidad, par, característica mecánica $n(T)$ y rendimiento en un mismo gráfico cada una, el esquema con los bornes normalizados y el cálculo de un punto de la característica mecánica a corriente nominal, justificando las discrepancias con lo medido.`}</P>
        <SeriesMotorFigure />
        <TryIt href="/simulators/motor-serie">Simulador del motor serie</TryIt>
      </NoteSection>

      <NoteSection title="5 · Pérdidas de la máquina de continua">
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>{String.raw`Cobre del inducido: $r_aI_a^2$, con la resistencia medida en continua y llevada a la temperatura de referencia.`}</P>
          </li>
          <li>
            <P>{String.raw`Escobillas: la caída de contacto de las escobillas multiplicada por $I_a$.`}</P>
          </li>
          <li>
            <P>{String.raw`Hierro (junto con las mecánicas, se miden en vacío): lo que consume la máquina sin carga menos el cobre del inducido y las escobillas.`}</P>
          </li>
        </ul>
      </NoteSection>

      <NoteSection title="6 · Transformador trifásico: corrección de Pcc y seguridad">
        <P>{String.raw`El cuestionario de esta defensa incluye preguntas del ensayo de un transformador trifásico. Si el cortocircuito se hizo con una corriente $I_{med}$ distinta de la nominal, las pérdidas se llevan a la corriente nominal con el cuadrado de la relación:`}</P>
        <Eq tex="P_{cc}=P_{cc,med}\left(\frac{I_n}{I_{med}}\right)^2" n="2" />
        <P>{String.raw`La impedancia de cortocircuito por fase del lado de BT en estrella es la tensión de fase sobre la corriente de línea, $Z_{cc\,2}=\dfrac{U_{cc}/\sqrt3}{I_{cc}}$, con $U_{cc}$ la tensión de línea medida.`}</P>
        <P>{String.raw`Las cinco reglas de oro para trabajar sin tensión se aplican en este orden: 1) corte visible, 2) bloqueo de los dispositivos de maniobra, 3) verificación de ausencia de tensión, 4) puesta a tierra y en cortocircuito, 5) señalización de la zona de trabajo.`}</P>
      </NoteSection>

      <NoteSection title="7 · Preguntas de la defensa">
        <Defense
          items={[
            {
              question:
                "En el ensayo de un transformador trifásico hecho con una corriente distinta de la nominal, ¿cómo se obtiene la potencia de cortocircuito normalizada?",
              answer: String.raw`$P_{cc}=P_{cc,med}\,(I_n/I_{med})^2$.`,
              why: String.raw`Las pérdidas en el cobre son $R\,I^2$, así que se escalan con el cuadrado de la relación de corrientes. Con una relación de tensiones o con la relación sin cuadrado no da la pérdida a corriente nominal.`,
            },
            {
              question:
                "¿Cómo se logra una variación lineal de la velocidad en un motor de continua con excitación independiente?",
              answer: "Variando la tensión aplicada al circuito de armadura.",
              why: String.raw`$n\approx(U-r_aI_a)/(K\Phi)$: con flujo constante, la velocidad es lineal en $U$. Variar la excitación no es lineal, y aumentar la carga baja la velocidad.`,
            },
            {
              question:
                "¿Cómo se obtiene la impedancia de cortocircuito del lado de BT en el ensayo de un transformador trifásico?",
              answer: String.raw`Con la tensión de fase y la corriente de fase: $Z_{cc\,2}=\dfrac{U_{cc}/\sqrt3}{I_{cc}}$ si el lado está en estrella.`,
              why: "El circuito equivalente es por fase. En estrella la corriente de línea es la de fase y la tensión de fase es la de línea dividida por raíz de tres.",
            },
            {
              question:
                "Aparece un gráfico de característica externa y hay que decir de qué máquina es.",
              answer:
                "Se reconoce por la forma: independiente (baja poco), derivación (baja más y se dobla hacia atrás), compuesta aditiva (plana o creciente) y diferencial (cae muy rápido).",
              why: "Mirá la tabla de la sección 2. Si el gráfico es de un motor, la curva que se muestra es de velocidad o par frente a la corriente, no de tensión.",
            },
            {
              question:
                "En un motor serie, si se retira la carga acoplada al eje, ¿qué le pasa a la velocidad?",
              answer: "Aumenta mucho: el motor se embala.",
              why: String.raw`Sin carga baja la corriente, con ella el flujo, y como $n\propto 1/\Phi$ la velocidad crece sin límite.`,
            },
            {
              question:
                "¿Cómo varía la velocidad de un motor serie con la corriente de carga?",
              answer: "Disminuye al aumentar la corriente de carga.",
              why: String.raw`Al aumentar $I_a$ crece el flujo y la caída $(r_a+r_s)I_a$, y las dos reducen $n=(U-(r_a+r_s)I_a)/(KI_a)$. No crece ni se mantiene.`,
            },
            {
              question:
                "¿Cómo varía el par de un motor serie en la zona lineal de la curva de magnetización?",
              answer: "Crece con el cuadrado de la corriente del inducido.",
              why: String.raw`El flujo es proporcional a $I_a$ y el par a $\Phi I_a$, entonces $T=kI_a^2$.`,
            },
            {
              question:
                "¿Cómo se invierte el sentido de giro de un motor derivación?",
              answer:
                "Invirtiendo la conexión de la armadura o la del circuito de excitación (con la máquina detenida), pero no las dos.",
              why: "El par depende del producto del flujo y la corriente de armadura. Invertir uno de los dos invierte el par. Invertir los dos a la vez lo deja igual, y lo mismo pasa si se invierte la polaridad de toda la alimentación.",
            },
            {
              question:
                "¿Qué pasa si se abre el circuito de excitación de un motor derivación en pleno funcionamiento?",
              answer: "La velocidad crece en forma excesiva.",
              why: String.raw`El flujo cae al remanente y como $n\propto1/\Phi$ el motor se embala. Es la misma razón por la que no se arranca un serie sin carga.`,
            },
            {
              question:
                "¿Qué relación de corrientes se cumple en un generador derivación y en un motor serie?",
              answer: String.raw`Generador derivación: $I_a=I+I_f$. Motor serie: $I=I_a=I_s$.`,
              why: String.raw`En el generador, la armadura entrega la corriente de carga más la de excitación. En el motor serie, el inducido y el campo están en serie y por los dos circula la misma corriente.`,
            },
            {
              question:
                "¿Cómo se invierte la polaridad de la tensión de salida de un generador derivación?",
              answer:
                "Invirtiendo el sentido de giro y la conexión del circuito de excitación, las dos cosas.",
              why: "Con solo una, el campo que crea la excitación se opone al remanente y la máquina no se autoexcita. Con las dos, el remanente y el campo se refuerzan con polaridad opuesta a la original.",
            },
            {
              question:
                "¿Cuál es el orden correcto de las cinco reglas de oro?",
              answer:
                "Corte visible; bloqueo de los dispositivos de maniobra; verificación de ausencia de tensión; puesta a tierra y en cortocircuito; señalización de la zona de trabajo.",
              why: "El orden tiene lógica: primero se corta y se evita que alguien reenergice, después se comprueba que no hay tensión, se pone a tierra y recién entonces se señaliza la zona.",
            },
          ]}
        />
      </NoteSection>
    </NotePage>
  );
}
