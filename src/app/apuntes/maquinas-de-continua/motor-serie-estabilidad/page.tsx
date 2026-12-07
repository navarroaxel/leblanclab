import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { SeriesMotorFigure } from "@/components/diagrams/CurveFigures";

export const metadata: Metadata = {
  title: "Motor serie y estabilidad de funcionamiento",
  description:
    "Característica mecánica del motor de continua serie y condición de estabilidad del punto de trabajo con el mecanismo accionado.",
};

export default function Page() {
  return (
    <NotePage
      title="Motor serie y estabilidad de funcionamiento"
      intro="La característica par-velocidad del motor serie y cómo saber, con las curvas del motor y de la carga, si un punto de trabajo es estable."
    >
      <NoteSection title="1 · Característica mecánica del motor serie">
        <P>{String.raw`En el motor serie el campo está en serie con la armadura, así que el flujo depende de la corriente. Con el hierro sin saturar, $\Phi\propto I_a$, y la fem y el par son:`}</P>
        <Eq tex="E=k\,I_a\,\Omega\qquad T=k\,I_a^{2}\qquad U=E+R\,I_a" n="1" />
        <P>{String.raw`con $R=r_a+r_s$. Despejando $I_a$ de la ecuación de tensiones y reemplazando, la característica mecánica queda en forma cerrada:`}</P>
        <Eq
          tex="I_a=\frac{U}{k\,\Omega+R}\qquad T(\Omega)=\frac{k\,U^{2}}{(k\,\Omega+R)^{2}}\qquad\frac{dT}{d\Omega}=-\frac{2\,k\,T}{k\,\Omega+R}"
          n="2"
        />
        <P>{String.raw`El par disminuye al subir la velocidad (pendiente siempre negativa), y a bajas velocidades es muy grande: por eso el motor serie arranca con mucho par. Pero si el par de carga tiende a cero la velocidad crece sin límite.`}</P>
        <Callout title="Embalamiento">
          <P>{String.raw`Sin carga ($T\to0$) la corriente baja, el flujo baja y la velocidad sube cada vez más: el motor se embala y puede destruirse. Nunca se conecta un motor serie a una carga que pueda soltarse, como una correa.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="2 · Condición de estabilidad">
        <P>{String.raw`El conjunto motor y mecanismo con inercia total $J$ cumple:`}</P>
        <Eq tex="J\,\frac{d\Omega}{dt}=T_m(\Omega)-T_L(\Omega)" n="3" />
        <P>{String.raw`El punto de trabajo es donde las dos características se cortan, $T_m=T_L$. Es estable si, ante una perturbación de velocidad, el sistema vuelve. Si la velocidad sube un poco, hay que tener $T_m<T_L$ para que se frene, y si baja, $T_m>T_L$ para que se acelere. Linealizando:`}</P>
        <Eq
          tex="\left.\frac{d\,(T_m-T_L)}{d\Omega}\right|_{\Omega_0}<0\quad\Longleftrightarrow\quad\frac{dT_m}{d\Omega}<\frac{dT_L}{d\Omega}"
          n="4"
        />
        <P>{String.raw`En el gráfico par-velocidad: en el punto de corte, la curva del motor debe cortar a la de la carga de arriba hacia abajo cuando la velocidad crece (más inclinada hacia abajo que la carga).`}</P>
      </NoteSection>

      <NoteSection title="3 · Distintos mecanismos">
        <P>{String.raw`Con una carga $T_L\propto\Omega^{n}$, la pendiente de la carga en el punto de trabajo es $n\,T/\Omega$. Reemplazando en (4) con la pendiente del motor de (2):`}</P>
        <Eq tex="n>-\frac{2\,\Omega}{\Omega+R/k}" n="5" />
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>{String.raw`Par constante ($n=0$), por ejemplo un guinche, y par que crece con la velocidad (ventilador o bomba, $n=2$): estables siempre. La carga sube o es plana, y el motor baja.`}</P>
          </li>
          <li>
            <P>{String.raw`Potencia constante ($n=-1$): estable si $\Omega>R/k$. Solo a muy baja velocidad pierde estabilidad.`}</P>
          </li>
          <li>
            <P>{String.raw`Par que cae más rápido que $1/\Omega^2$ ($n\le-2$): nunca es estable, porque la carga cae más que el motor. Una perturbación se amplifica, la velocidad se dispara o el motor se frena hasta detenerse.`}</P>
          </li>
        </ul>
        <P>{String.raw`El exponente límite está siempre entre $-2$ y $0$. Con una resistencia $R$ chica, vale casi $-2$ en toda la zona de trabajo.`}</P>
        <P>{String.raw`Ejemplo ilustrativo del simulador: 230 V, $R=0{,}5\,\Omega$, 50 A a 1500 rpm. Con un mecanismo de par constante el punto es estable. Con $n=-3$, un 5 % de perturbación hace que la velocidad se dispare o que el motor se frene.`}</P>
        <SeriesMotorFigure />
        <TryIt href="/simuladores/motor-serie">
          Dibujar las curvas y probar cargas
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
