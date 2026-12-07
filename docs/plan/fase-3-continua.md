# Fase 3 — Máquinas de corriente continua

El alcance sale de los parciales 2 y de los finales en `docs/sources/discord/examenes` y de `ejercicios/mcc-ejercicios-parcial2-resueltos.pdf`.

**Hallazgo importante:** el parcial 2 no es solo continua. En los cinco parciales 2 hay un problema de motor derivación (2024-12-03 B, 2025-12-02 A) o de **trafo trifásico con grupo de conexión** (Yd11, Dy5, Yd7), y los teóricos incluyen autotransformador, Scott, banco Y-Δ en vacío y transitorios del trafo. Eso queda como **Fase 3b**.

| Tema                                                | Dónde aparece                                                    | Estado                                                                |
| --------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------- |
| Motor derivación: E, Te vs. par útil, η, balance    | Parcial 2025-12-02 A, parcial 2024-12-03 B, ejercicio resuelto 1 | **Simulador** `/simuladores/maquinas-de-continua` + apunte            |
| Generador compuesto largo/corto                     | Final 2024-07-22 (teórico), ejercicio resuelto 4                 | **Simulador** + apunte                                                |
| Curva de vacío, autoexcitación, dimensionado        | Parcial 2025-12-02 B (teórico 1), ejercicio resuelto 5           | **Simulador** + apunte                                                |
| Motor serie: estabilidad con curvas mecánicas       | Parcial 2026-12-01 A (teórico 1)                                 | **Simulador `/simuladores/motor-serie`** + apunte                     |
| Motor derivación con tensión reducida               | Parcial 2023-12-19 (teórico 2): U/2, If y potencia constantes    | **Panel en `/simuladores/maquinas-de-continua`** + sección del apunte |
| Arrollamiento del inducido (desarrollo, escobillas) | Final 2021-03-10 pregunta 2 (6 ranuras, 2 polos, imbricado)      | **Simulador `/simuladores/arrollamiento-inducido`** + apunte          |
| Reacción de armadura, característica externa        | Final 2024-07-22 (gráfico de características externas)           | **Simulador `/simuladores/caracteristicas-externas`** + apunte        |

## Hecho

`src/lib/dc-machine.ts`: motor derivación (If, Ia, E, KΦ, Pem, pérdidas, Te, par útil, η), generador compuesto (largo y corto), curva de vacío (interpolación e inversa, escalado con la velocidad), excitación desde el par, autoexcitación (intersección recta–curva) y resistencia crítica.

Validado con datos reales (`src/lib/dc-machine.test.ts`):

- Parcial 2025-12-02 A: E = 190 V, Pshaft = 37,5 kW, par útil 298,4 N·m (Te = 302,4), η = 80,7 %.
- Parcial 2024-12-03 B: E = 220,75 V, el balance cierra, η = 86,2 % (la velocidad no está en el enunciado: 1500 rpm es ilustrativa).
- Ejercicio resuelto 1: Ia = 198 A, E = 190,4 V, par útil 296 N·m. El manuscrito redondea KΦ a 1,52 y da 300,9 N·m y 81,11 %; con KΦ exacto salen 300,0 N·m y 80,9 %.
- Ejercicio resuelto 4: E = 272,2 V (larga) y 272,124 V (corta).
- Ejercicio resuelto 5: KΦ = 3 V·s, E = 314,16 V, 4700 A·v → 85,1 Ω derivación o 94 espiras serie.

También se agregó a `transformer.test.ts` el parcial 2 recup. 2023-12-19 (Yd7, 100 kVA): η a In con cos φ 0,8 = 96,6 %, a media carga con cos φ 1 = 96,8 %, máximo en 88,4 kVA con 97,2 %. Se resuelve con la librería de la Fase 1 porque el rendimiento solo necesita potencias totales.

Supuestos a tener presentes: la curva de vacío del simulador es la del ejercicio 5 (a 1000 rpm), fija; la resistencia crítica es la pendiente del primer tramo de esa curva (aproximación, la curva está discretizada).

## Fase 3b — Trifásicos con grupo de conexión (hecho en parte)

Frecuencia en los parciales 2: grupos de conexión en 3 de 5, transitorios en 3 de 5.

`src/lib/three-phase.ts`: modelo ideal (sin corriente de vacío ni impedancia) con las 12 conexiones usuales (Yy0/6, Dd0/6, Dy1/5/7/11, Yd1/5/7/11). Cada grupo se arma por tipo y orientación del triángulo y polaridad, y el índice horario sale de los fasores (el test verifica que coincide con el nombre de los 12). Equilibrio de fmm por columna N1·I1 = ±N2·I2; la corriente homopolar solo circula dentro de un triángulo; el primario en estrella sin neutro bloquea una carga fase–neutro (el simulador lo avisa).

Validado con las resoluciones manuscritas y los enunciados (`src/lib/three-phase.test.ts`):

- Parcial 2025-12-02 B (Yd11 200 kVA 66/13,2 kV, 8,75 A entre u-v): bobinados BT 2,92 / 5,83 / 2,92 A, AT 1,01 / 2,02 / 1,01 A, y el bobinado cargado queda al 115 % (2/√3).
- Ejercicio resuelto 2 (Dy5 500 kVA, fase–neutro nominal): líneas AT 12,63 A, 0 y −12,63 A.
- Parcial 2026-12-01 A (Dy5, 400 kW cos φ 0,8): con las tres fases, 721,7 A en BT y 12,63 A por bobinado de AT; con la fase u abierta, 625 A en v y w, 10,93 A por bobinado de AT y líneas de AT 10,93 / 10,93 / 21,87 A.

| Tema                                                                           | Estado                                                         |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Grupo de conexión, índice horario, fases y líneas en AT y BT                   | **Simulador `/simuladores/trafo-trifasico`** + apunte          |
| Carga monofásica entre dos fases (Yd11), fase–neutro (Dy5), fase abierta (Dy5) | **Simulador** + apunte                                         |
| Autotransformador reductor: fem, fmm, corrientes, tensiones, potencias         | **Simulador `/simuladores/autotransformador`** + apunte        |
| Banco Y-Δ de monofásicos en vacío, triángulo abierto y cerrado                 | **Simulador `/simuladores/banco-estrella-triangulo`** + apunte |
| Conexión Scott                                                                 | **Simulador `/simuladores/conexion-scott`** + apunte           |
| Transitorio de cortocircuito y de conexión en vacío                            | **Simulador `/simuladores/transitorios`** + apunte             |
| Parámetros del circuito equivalente trifásico (ensayos e instrumentos)         | **Simulador `/simuladores/parametros-trifasico`** + apunte     |

Limitaciones del modelo: no hay impedancia ni corriente de vacío, así que no calcula regulación ni la tensión que se desplaza con carga desequilibrada; los esquemas de bobinados no se dibujan, solo el fasorial; no incluye las conexiones zigzag ni los grupos de horas pares con triángulo en ambos lados (Dd2, Dd4, ...).

### Transitorios (hecho)

`src/lib/transients.ts`: cortocircuito brusco i = √2·Icc·[sin(θ+α−φcc) − sin(α−φcc)·e^(−θ/tanφcc)] con ángulo favorable α = φcc y desfavorable α = φcc − 90°, factor de pico κ (contrastado con IEC 60909); conexión en vacío integrando dλ/dθ = sin(θ+α) − r·i(λ) con RK4 y una curva de saturación lineal con codo.

Los enunciados son teóricos, sin números. Los tests contrastan la solución analítica contra una integración numérica independiente (RK4 de la ecuación diferencial), la condición favorable (sin aperiódica), el pico de 24,1·In con κ = 1,36 del trafo de 500 kVA, flujo máximo 2 + λr, el caso lineal con resistencia contra su forma cerrada, y que el flujo remanente de signo opuesto reduce la corriente.

Matiz: α = φcc − 90° maximiza la componente aperiódica inicial (teoría de los apuntes), pero el pico total máximo ocurre en un ángulo apenas distinto (24,4 vs 24,1·In con el trafo de 500 kVA, 1,4 % más).

Datos ilustrativos: codo, L de saturación e I0 de la conexión en vacío no vienen de ningún examen. Es un modelo simple de saturación, no una curva B-H real, y no modela el flujo remanente que queda después de desconectar.

### Autotransformador (hecho)

`src/lib/autotransformer.ts`: reductor ideal, monofásico o trifásico en estrella. I1 = I2/a, Ic = I2 − I1, fem serie/común, S_ind = S·(1 − 1/a), S_cond = S/a y ucc_auto = ucc·(1 − 1/a). El enunciado (2025-12-02 A, teórico 1) pide las ecuaciones sin números: los tests verifican las identidades (equilibrio de fmm, las dos partes transforman la misma potencia, fem por espira igual) y la ucc se contrasta con la caída de tensión en la parte serie. Los ejemplos numéricos son propios. No modela impedancia ni pérdidas por separado; la relación de ucc supone los mismos bobinados conectados como transformador de dos bobinados.

### Banco Y-Δ en vacío (hecho)

`src/lib/delta-bank.ts`: la corriente de magnetización de un núcleo que satura (modelo cúbico i = i0·(φ + κφ³)) tiene 3ª armónica homopolar. Con el triángulo cerrado circula por él y el flujo y las tensiones quedan senoidales; con el triángulo abierto la corriente es senoidal, el flujo se aplana y aparece 3ª armónica de fem, que se anula en las tensiones de línea y se suma ×3 en la apertura del triángulo. El enunciado (2025-12-02 A, teórico 2) no trae números: los tests verifican los coeficientes de Fourier exactos del modelo y las propiedades (solo armónicas impares, cancelación en la línea, suma en la apertura).

### Pendientes de continua (hechos)

- `series-motor.ts`: T(Ω) = kU²/(kΩ+R)², pendiente −2kT/(kΩ+R); criterio dT_m/dΩ < dT_L/dΩ; para T_L ∝ Ωⁿ queda n > −2Ω/(Ω+R/k) (siempre estable con n ≥ 0, nunca con n ≤ −2). Se valida además con una simulación dinámica J·dΩ/dt = T_m − T_L. Máquina de 230 V, 0,5 Ω y 50 A a 1500 rpm: ilustrativa (el enunciado del parcial 2026-12-01 A no trae números).
- `reducedVoltagePoint` en `dc-machine.ts`: potencia constante → ra·Ia'² − U'·Ia' + Pem = 0. Con los datos del parcial 2025-12-02 A (ra·Ia = 17 % de U) reducir U a la mitad **no tiene solución real**; sin ra daría Ia ×2 y n ÷2.
- `armature-winding.ts`: imbricado simple progresivo de doble capa; la fem de cada lado sale de la regla de la mano derecha y de ahí los potenciales de las delgas, las escobillas y su polaridad. Para el final 2021-03-10 (6 ranuras, 2 polos): bobinas 1 y 4 en cortocircuito, potenciales 0,0,1,2,2,1, escobilla negativa en las delgas 1–2 y positiva en las 4–5, 2 ramas de 3 bobinas. Solo imbricado progresivo (no ondulado ni retrogresivo).
- `external-characteristic.ts`: independiente, derivación y compuesta (larga/corta, acumulativa/diferencial) con reacción de armadura como fmm desmagnetizante k·Ia. Se resuelve U por barrido y bisección, tomando la raíz mayor; la derivación y la diferencial pueden no tener punto estable (la curva termina). Datos: generador del ejercicio 4 sobre la curva del ejercicio 5, con Nf = 1500 y 833 rpm para trabajar saturado; vueltas del serie, reacción de armadura y velocidad son ilustrativas. No se dibuja el tramo inferior de la derivación (el repliegue hacia el cortocircuito).

### Scott y parámetros trifásicos (hecho)

`src/lib/scott.ts`: principal con primario entre B–C y toma central, teaser de (√3/2)·N1 desde la toma a A. U_BC = U_L∠−90°, U_AM = 1,5·U_a: el teaser adelanta 90° y las tensiones secundarias salen iguales y en cuadratura. Corrientes I_A = I_T, I_B = I_M − I_T/2, I_C = −I_M − I_T/2. El enunciado (2026-12-01 A, teórico 2) no trae números: los tests verifican las identidades (corrientes de línea iguales y a 120° con carga bifásica equilibrada, S_M = S_T = S/2, I_T = 1,155·I_M, conservación de potencia compleja, las dos cargas monofásicas límite). Datos del simulador ilustrativos (13,2 kV, 400 V, 100 kVA por fase). Modelo ideal: sin impedancia ni corriente de vacío.

`src/lib/three-phase-params.ts`: el trifásico se reduce a su estrella equivalente por fase (S/3, U_L/√3, P/3, corriente de línea) y reutiliza la librería de la Fase 1; incluye el método de los dos vatímetros (P = W1 + W2, Q = √3·(W1 − W2)). Test principal: tres monofásicos del problema de 500 kVA forman un banco y los valores relativos salen iguales con el AT en estrella o en triángulo. Con los datos del parcial 2023-12-19 (100 kVA 400/6600 V): uRcc = 1,6 %, ucc = 4,76 % (suponiendo el cortocircuito en el lado de 6600 V), uXcc = 4,48 %, Gp = 1,25 %. I0 no viene en el enunciado: el 3 A del simulador es ilustrativo. Un bobinado real en triángulo tiene tres veces la impedancia de la fase de la estrella equivalente.

Con esto quedan cubiertos todos los temas teóricos y problemas de los parciales 2 relevados. Pendiente posible: ondulado/retrogresivo en el arrollamiento, zigzag y horas pares con triángulo doble en los grupos, la curva B-H real en los transitorios, y revisar el sitio en el navegador (ninguna interacción se probó en pantalla).
