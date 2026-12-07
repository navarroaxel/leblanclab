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
  ReactorCircuit,
  ReactorCoreSketch,
  ReactorPhasors,
} from "@/components/diagrams/ReactorFigures";

export const metadata: Metadata = {
  title: "Reactor con entrehierro",
  description:
    "Circuito magnético con entrehierro, corriente magnetizante, corriente de pérdidas, fem inducida y circuito equivalente del reactor.",
};

export default function Page() {
  return (
    <NotePage
      title="Reactor con entrehierro"
      intro="Cómo calcular la corriente de vacío y la fem de un reactor con núcleo de hierro y entrehierro, y cómo se llega a su circuito equivalente."
    >
      <NoteSection title="1 · Fuerza electromotriz inducida">
        <P>{String.raw`Con tensión sinusoidal aplicada, el flujo también lo es: $\phi=\Phi_{max}\sin\omega t$. Por la ley de Faraday la fem inducida en la bobina de $N$ espiras tiene valor eficaz:`}</P>
        <Eq tex="E=4{,}44\,f\,N\,S_{Fe}\,B_{max}" n="1" />
        <P>{String.raw`El 4,44 es $4\,k_f$ con el factor de forma $k_f=1{,}11$ de la sinusoide. Si se desprecia la resistencia del bobinado, $E\approx U$: una tensión fija y una frecuencia fija imponen un $B_{max}$ fijo, sea cual sea el entrehierro.`}</P>
        <ReactorCoreSketch />
      </NoteSection>

      <NoteSection title="2 · Corriente magnetizante">
        <P>{String.raw`Para crear esa inducción hace falta una fuerza magnetomotriz. Por Ampère, con el hierro y el entrehierro en serie:`}</P>
        <Eq
          tex="N\,I_{max}=H_{Fe}\,l_{Fe}+H_g\,l_g=B_{max}\left(\frac{l_{Fe}}{\mu_0\,\mu_r}+\frac{l_g}{\mu_0}\right)"
          n="2"
        />
        <P>{String.raw`Con la corriente sinusoidal, la corriente magnetizante eficaz es:`}</P>
        <Eq tex="I_m=\frac{I_{max}}{\sqrt{2}}" n="3" />
        <Callout title="Por qué se pone un entrehierro">
          <P>{String.raw`En el aire $\mu_r=1$, mientras que en el hierro vale miles. Aunque $l_g$ sea muy chico, el término $l_g/\mu_0$ pesa mucho más que $l_{Fe}/(\mu_0\mu_r)$: casi toda la fmm se gasta en el entrehierro. Como el aire es lineal, el reactor se vuelve casi lineal y su inductancia queda fijada por $l_g$, no por la saturación del hierro.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="3 · Pérdidas y corriente de vacío">
        <P>{String.raw`Las pérdidas en el hierro se representan con una resistencia $R_p$ en paralelo con la reactancia magnetizante $X_m$, porque así dependen de $E^2$ como las pérdidas reales ($\propto f^2B^2$). Con la potencia reactiva $Q_m=E\,I_m$:`}</P>
        <Eq
          tex="I_p=\frac{P_{Fe}}{E}\qquad R_p=\frac{E^{2}}{P_{Fe}}\qquad X_m=\frac{E}{I_m}"
          n="4"
        />
        <Eq
          tex="I_0=\sqrt{I_m^{2}+I_p^{2}}\qquad\cos\varphi_0=\frac{I_p}{I_0}"
          n="5"
        />
        <P>{String.raw`$I_m$ atrasa $90^\circ$ respecto de $E$ e $I_p$ está en fase con $E$. Si el enunciado da $P_{Fe}$ como fracción $\alpha$ de $Q_m$, entonces $P_{Fe}=\alpha\,E\,I_m$ y $I_p=\alpha\,I_m$.`}</P>
        <div className="grid gap-6 md:grid-cols-2">
          <ReactorCircuit />
          <ReactorPhasors />
        </div>
      </NoteSection>

      <NoteSection title="4 · Ejemplo: parcial 23/12/2025, tema A">
        <P>{String.raw`Núcleo con $N=500$ espiras, $f=50\,\mathrm{Hz}$, $l_{Fe}=1{,}6\,\mathrm{m}$, $S=100\,\mathrm{cm^2}$, $l_g=2\,\mathrm{mm}$, $\mu_r=5000$, $B_{max}=1{,}3\,\mathrm{T}$ y $P_{Fe}=10\,\%$ de $Q_m$.`}</P>
        <P>{String.raw`Intensidades de campo: $H_{Fe}=\dfrac{1{,}3}{4\pi10^{-7}\cdot5000}=207\,\mathrm{A/m}$ y $H_g=\dfrac{1{,}3}{4\pi10^{-7}}=1{,}035\cdot10^{6}\,\mathrm{A/m}$.`}</P>
        <Eq tex="N\,I_{max}=207\cdot1{,}6+1{,}035\cdot10^{6}\cdot0{,}002=331+2069=2400\ \mathrm{A{\cdot}v}" />
        <P>{String.raw`El entrehierro aporta el 86 % de la fmm con apenas 2 mm. Entonces:`}</P>
        <Eq tex="I_{max}=\frac{2400}{500}=4{,}80\,\mathrm{A}\qquad I_m=\frac{4{,}80}{\sqrt2}=3{,}394\,\mathrm{A}" />
        <Eq tex="I_p=0{,}1\,I_m=0{,}339\,\mathrm{A}\qquad I_0=\sqrt{3{,}394^2+0{,}339^2}=3{,}411\,\mathrm{A}" />
        <Eq tex="E=4{,}44\cdot50\cdot500\cdot0{,}01\cdot1{,}3=1443\,\mathrm{V}" />
        <P>{String.raw`Los parámetros del circuito equivalente salen de (4): $X_m=1443/3{,}394=425\,\Omega$ y $R_p=E^2/P_{Fe}=4251\,\Omega$, con $P_{Fe}=0{,}1\cdot1443\cdot3{,}394=490\,\mathrm{W}$.`}</P>
        <TryIt href="/simuladores/reactor">
          Variar el entrehierro en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
