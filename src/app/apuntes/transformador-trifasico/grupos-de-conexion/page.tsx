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
  GroupFigure,
  LoadedGroupFigure,
} from "@/components/diagrams/GroupFigure";

export const metadata: Metadata = {
  title: "Grupos de conexión y cargas desequilibradas",
  description:
    "Índice horario, valores de fase y de línea, equilibrio de fuerzas magnetomotrices por columna y bobinados sobrecargados con cargas desequilibradas.",
};

export default function Page() {
  return (
    <NotePage
      title="Grupos de conexión y cargas desequilibradas"
      intro="Cómo se determina el índice horario de un trafo trifásico y cómo se reparten las corrientes en los bobinados cuando la carga no es equilibrada."
    >
      <NoteSection title="1 · Valores de fase y de línea">
        <P>{String.raw`Con $S_n$ y la tensión de línea $U_L$ de cada lado, la corriente de línea nominal es $I_L=S_n/(\sqrt{3}\,U_L)$. Lo que cambia según la conexión es el valor de fase, que es el de cada bobinado:`}</P>
        <Eq
          tex="\text{Estrella:}\ U_f=\frac{U_L}{\sqrt{3}},\ I_f=I_L\qquad\text{Triángulo:}\ U_f=U_L,\ I_f=\frac{I_L}{\sqrt{3}}"
          n="1"
        />
        <P>{String.raw`La relación de transformación de los bobinados, $a_f=N_1/N_2=U_{f1}/U_{f2}$, usa las tensiones de fase y no las de línea. Por eso en un Dy con 13,2/0,4 kV es $a_f=13{,}2/(0{,}4/\sqrt{3})=57{,}16$ y no 33.`}</P>
      </NoteSection>

      <NoteSection title="2 · Índice horario">
        <P>{String.raw`El grupo de conexión se escribe con una letra para la alta (mayúscula), una para la baja (minúscula) y un número $H$ de 0 a 11: la tensión de línea de baja atrasa a la de alta $30^\circ\cdot H$, como la hora de un reloj donde la aguja larga (AT) está en las 12.`}</P>
        <P>{String.raw`El desfase sale de dos cosas. La conexión en triángulo adelanta o atrasa $30^\circ$ la tensión de línea respecto de la de fase, según cómo se cierre el triángulo, y la estrella no agrega nada. Si se invierte la polaridad de un lado, agrega $180^\circ$. Con eso se arman los grupos usuales:`}</P>
        <Eq
          tex="\text{Dy11}:\ \text{la BT adelanta }30^\circ\ (\text{atraso de }330^\circ)\qquad\text{Dy5}:\ \text{atrasa }150^\circ\qquad\text{Yy0}:\ 0^\circ"
          n="2"
        />
        <P>{String.raw`Para demostrar el desfase se dibuja el triángulo de tensiones de línea de AT con las fases U, V y W, se superpone el de BT girado el ángulo que corresponde, y se marca el ángulo entre $U$ y $u$.`}</P>
        <Callout title="Cómo se arma el esquema">
          <P>{String.raw`Cada columna tiene una bobina de AT y una de BT con la misma polaridad: los puntos del mismo lado. Se cierra cada lado con la conexión que pide el grupo y se dibuja el diagrama fasorial a partir de las bobinas. Un cambio de hora en un trafo de un mismo tipo (por ejemplo Dy5 a Dy11) es solo una reconexión de los terminales de BT.`}</P>
        </Callout>
        <P>{String.raw`Los grupos de los exámenes, dibujados: la conexión de los bobinados, los fasores de los dos lados y el reloj. En Dy5 los bobinados de BT están invertidos respecto de Dy11, y eso suma $180^\circ$ al desfase.`}</P>
        <div className="space-y-10">
          <GroupFigure name="Dy5" />
          <GroupFigure name="Yd11" />
          <GroupFigure name="Yd7" />
        </div>
      </NoteSection>

      <NoteSection title="3 · Equilibrio de fmm por columna">
        <P>{String.raw`Si se desprecia la corriente de vacío, la fuerza magnetomotriz neta de cada columna es cero: lo que aporta el primario lo compensa el secundario. Para la columna $k$:`}</P>
        <Eq
          tex="N_1\,I_{1k}=N_2\,I_{2k}\quad\Longrightarrow\quad I_{1k}=\frac{I_{2k}}{a_f}"
          n="3"
        />
        <P>{String.raw`En un lado en estrella la corriente de línea es la del bobinado. En un triángulo la de línea es la diferencia de dos bobinados, $I_{L}=I_{fk}-I_{f(k-1)}$, y la corriente homopolar (la que sería igual en los tres) circula adentro del triángulo sin salir a la línea. Eso resuelve los dos casos siguientes.`}</P>
      </NoteSection>

      <NoteSection title="4 · Carga monofásica entre dos fases: Yd11">
        <P>{String.raw`Trafo Yd11 de 200 kVA, 66/13,2 kV (parcial 02/12/2025, tema B). Corrientes nominales: AT $I_L=I_f=1{,}75\,\mathrm{A}$; BT $I_L=8{,}75\,\mathrm{A}$ e $I_f=5{,}05\,\mathrm{A}$.`}</P>
        <P>{String.raw`Se conecta una carga resistiva pura de 8,75 A entre las fases $u$ y $v$ de BT. Por las otras líneas no sale corriente. En el triángulo, esa corriente se reparte en dos caminos: por el bobinado $uv$ pasa $\tfrac{2}{3}$ y por los otros dos, en serie, $\tfrac{1}{3}$ cada uno:`}</P>
        <Eq
          tex="I_{f}=\left(\tfrac{1}{3},\,-\tfrac{2}{3},\,\tfrac{1}{3}\right)\cdot8{,}75=(2{,}92;\,-5{,}83;\,2{,}92)\,\mathrm{A}"
          n="4"
        />
        <P>{String.raw`Con $a_f=38{,}1/13{,}2=2{,}886$, las corrientes de AT (estrella, línea igual a fase) son $1{,}01\,\mathrm{A}$, $-2{,}02\,\mathrm{A}$ y $1{,}01\,\mathrm{A}$.`}</P>
        <P>{String.raw`El bobinado cargado con 5,83 A supera sus 5,05 A nominales: está al $5{,}83/5{,}05=2/\sqrt{3}=115\,\%$. Lo mismo pasa en AT, donde la corriente de 2,02 A es el 115 % de 1,75 A. Aunque la carga sea igual a la corriente nominal de línea, un solo bobinado de cada lado queda sobrecargado.`}</P>
        <LoadedGroupFigure scenario="yd11-uv" />
      </NoteSection>

      <NoteSection title="5 · Fase – neutro en Dy5">
        <P>{String.raw`Trafo Dy5 de 500 kVA, 13,2/0,4 kV, con una carga resistiva entre una fase de BT y el neutro que hace circular la corriente nominal, $I_{2n}=500000/(\sqrt{3}\cdot400)=721{,}7\,\mathrm{A}$.`}</P>
        <P>{String.raw`Solo hay corriente en un bobinado de BT, y por (3) en uno de AT: $I_{1}=721{,}7/57{,}16=12{,}63\,\mathrm{A}$. El triángulo de AT la entrega desde dos líneas, con signos opuestos, y la tercera línea queda sin corriente:`}</P>
        <Eq tex="I_U=12{,}63\,\mathrm{A}\qquad I_V=0\qquad I_W=-I_U" n="5" />
        <Callout title="Por qué no con Yy">
          <P>{String.raw`Una carga fase–neutro lleva corriente homopolar. Con el primario en triángulo, esa componente circula por el triángulo y no sale a la línea. En un Yy sin neutro de AT no tiene camino: aparece flujo homopolar y la tensión de fase se desplaza. El modelo ideal ya no vale.`}</P>
        </Callout>
        <LoadedGroupFigure scenario="dy5-neutral" />
      </NoteSection>

      <NoteSection title="6 · Carga trifásica con una fase abierta">
        <P>{String.raw`Dy5 de 500 kVA con una carga equilibrada en estrella, sin neutro, de 400 kW y $\cos\varphi=0{,}8$ (parcial 01/12/2026, tema A). Cada fase tiene $Z=U_L^2/S=400^2/500000=0{,}32\,\Omega$ y la corriente es la nominal, 721,7 A. En AT las fases de bobinado llevan 12,63 A y las líneas 21,87 A.`}</P>
        <P>{String.raw`Al abrir el interruptor de la fase $u$ de BT, las fases $v$ y $w$ quedan en serie entre sí, conectadas a la tensión de línea $U_{vw}=400\,\mathrm{V}$:`}</P>
        <Eq
          tex="I=\frac{U_{vw}}{2\,Z}=\frac{400}{0{,}64}=625\,\mathrm{A}"
          n="6"
        />
        <P>{String.raw`Por la fase abierta no pasa corriente. Los bobinados de BT $v$ y $w$ llevan 625 A (el 87 % de la nominal), los de AT $625/57{,}16=10{,}93\,\mathrm{A}$, y las líneas de AT quedan en $10{,}93$, $10{,}93$ y $21{,}87\,\mathrm{A}$.`}</P>
        <LoadedGroupFigure scenario="dy5-open" />
        <TryIt href="/simuladores/trafo-trifasico">
          Probar los casos en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
