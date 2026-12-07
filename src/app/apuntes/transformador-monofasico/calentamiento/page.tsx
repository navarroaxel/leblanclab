import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { HeatingFigure } from "@/components/diagrams/CurveFigures";

export const metadata: Metadata = {
  title: "Calentamiento del transformador",
  description:
    "Sobreelevación máxima de temperatura, constante de tiempo, cómo se determinan experimentalmente y régimen de carga variable.",
};

export default function Page() {
  return (
    <NotePage
      title="Calentamiento del transformador"
      intro="Qué definen θmax y τ, cómo se miden en un ensayo y cómo se calcula la temperatura cuando la carga cambia en el tiempo."
    >
      <NoteSection title="1 · Balance de energía">
        <P>{String.raw`Se trata al transformador como un cuerpo homogéneo con capacidad térmica $C$ [J/°C] y superficie radiante $S$ [m²]. Las pérdidas $P$ [W] calientan el cuerpo y el exceso de temperatura $\theta$ sobre el ambiente se disipa con un coeficiente total $h$ [W/m²·°C]:`}</P>
        <Eq tex="P\,dt=C\,d\theta+h\,S\,\theta\,dt" n="1" />
        <P>{String.raw`Resolviendo con $\theta(0)=0$ queda un crecimiento exponencial hacia un valor final:`}</P>
        <Eq
          tex="\theta(t)=\theta_{max}\left(1-e^{-t/\tau}\right)\qquad\theta_{max}=\frac{P}{h\,S}\qquad\tau=\frac{C}{h\,S}"
          n="2"
        />
        <P>{String.raw`$\theta_{max}$ es la sobreelevación máxima de temperatura: se alcanza cuando todo el calor generado se disipa. $\tau$ es la constante de tiempo, el tiempo que tardaría en llegar a $\theta_{max}$ si siguiera subiendo al ritmo inicial.`}</P>
      </NoteSection>

      <NoteSection title="2 · Qué parámetros definen cada constante">
        <P>{String.raw`$\theta_{max}$ depende de las pérdidas y de la refrigeración ($P$, $h$, $S$), no de la masa. $\tau$ depende de la masa y de la refrigeración ($C$, $h$, $S$), no de las pérdidas. Por eso un transformador más pesado tarda más en calentarse, pero llega a la misma temperatura final.`}</P>
        <P>{String.raw`Con carga $c$ las pérdidas son $P_0+c^2P_{Cun}$, y como $h\,S$ no cambia:`}</P>
        <Eq
          tex="\theta_{max}(c)=\theta_{max,\,1}\;\frac{P_0+c^{2}\,P_{Cun}}{P_0+P_{Cun}}"
          n="3"
        />
        <Callout title="Plena carga y vacío">
          <P>{String.raw`En vacío solo hay pérdidas en el hierro. Dividiendo las dos sobreelevaciones finales: $\theta_{max,\,1}/\theta_{max,\,0}=(P_0+P_{Cun})/P_0$, de donde sale la relación $P_{Cun}/P_0$ sin conocer $h\,S$.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="3 · Cómo se determinan experimentalmente">
        <P>{String.raw`Se hace funcionar el transformador a carga constante (típicamente nominal) desde temperatura ambiente y se mide la temperatura a intervalos hasta que se estabiliza.`}</P>
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>{String.raw`$\theta_{max}$: es el valor en que se estabiliza la curva, medido sobre el ambiente.`}</P>
          </li>
          <li>
            <P>{String.raw`$\tau$, por tangente: la tangente a la curva en el origen corta la horizontal $\theta_{max}$ en $t=\tau$.`}</P>
          </li>
          <li>
            <P>{String.raw`$\tau$, por el 63,2 %: en $t=\tau$ la sobreelevación vale $\theta_{max}(1-e^{-1})=0{,}632\,\theta_{max}$.`}</P>
          </li>
          <li>
            <P>{String.raw`Con una sola lectura $\theta_1$ en $t_1$ y $\tau$ conocida:`}</P>
          </li>
        </ul>
        <Eq tex="\theta_{max}=\frac{\theta_1}{1-e^{-t_1/\tau}}" n="4" />
        <P>{String.raw`Para el enfriamiento se desconecta en régimen y se mide la caída. Sigue $\theta(t)=\theta_0\,e^{-t/\tau_2}$ y se determina $\tau_2$ igual que antes. Es habitual que $\tau_2$ sea mayor que la de calentamiento $\tau_1$, porque con la máquina parada falta la circulación forzada del refrigerante.`}</P>
        <HeatingFigure />
      </NoteSection>

      <NoteSection title="4 · Régimen de carga variable">
        <P>{String.raw`Cada tramo es una exponencial que arranca de la sobreelevación con que terminó el anterior. En servicio con carga $c$ durante $\Delta t$:`}</P>
        <Eq
          tex="\theta=\theta_{max}(c)-\left[\theta_{max}(c)-\theta_i\right]e^{-\Delta t/\tau_1}"
          n="5"
        />
        <P>{String.raw`Desconectado durante $\Delta t$ (todas las pérdidas se anulan, también las del hierro):`}</P>
        <Eq tex="\theta=\theta_i\,e^{-\Delta t/\tau_2}" n="6" />
        <P>{String.raw`Como cada tramo es monótono, el máximo de temperatura del régimen está siempre al final de un tramo en servicio.`}</P>
      </NoteSection>

      <NoteSection title="5 · Ejemplos">
        <P>{String.raw`Parcial 17/12/2024. $\tau=60\,\mathrm{min}$ y $39\,^\circ\mathrm{C}$ tras 2 h a plena carga. Por (4): $\theta_{max}=39/(1-e^{-2})=45{,}10\,^\circ\mathrm{C}$. Con $P_0=64{,}74\,\mathrm{W}$ y $P_{Cun}=114{,}1\,\mathrm{W}$, al 150 % de carga $\theta_{max}(1{,}5)=45{,}10\cdot\frac{64{,}74+2{,}25\cdot114{,}1}{178{,}84}=81{,}07\,^\circ\mathrm{C}$.`}</P>
        <P>{String.raw`Régimen: 1 h a plena carga ($28{,}51\,^\circ\mathrm{C}$), ½ h desconectado ($17{,}29\,^\circ\mathrm{C}$, tomando $\tau_2=\tau_1$ porque el enunciado no da otra) y ½ h al 150 %. Termina en $42{,}39\,^\circ\mathrm{C}$, que es además el máximo.`}</P>
        <P>{String.raw`Final 22/07/2024. 200 kVA, $\eta=97\,\%$, $P_{Fe}=P_{Cun}/2$, $h\,S=50\cdot2=100\,\mathrm{W/^\circ C}$. Las pérdidas a plena carga son $200000\,(1/0{,}97-1)=6186\,\mathrm{W}$, entonces $\theta_{max}=61{,}86\,^\circ\mathrm{C}$. Tras 3 h con $\tau_1=1\,\mathrm{h}$: $61{,}86\,(1-e^{-3})=58{,}78\,^\circ\mathrm{C}$, que con 25 °C de ambiente da $83{,}8\,^\circ\mathrm{C}$. Es el máximo del régimen: la hora siguiente sin servicio lo baja y la segunda hora de carga no llega a superarlo.`}</P>
        <TryIt href="/simuladores/calentamiento">
          Armar el régimen en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
