# Fase 3 — Máquinas de corriente continua

El alcance sale de los parciales 2 y de los finales en `docs/sources/discord/examenes` y de `ejercicios/mcc-ejercicios-parcial2-resueltos.pdf`.

**Hallazgo importante:** el parcial 2 no es solo continua. En los cinco parciales 2 hay un problema de motor derivación (2024-12-03 B, 2025-12-02 A) o de **trafo trifásico con grupo de conexión** (Yd11, Dy5, Yd7), y los teóricos incluyen autotransformador, Scott, banco Y-Δ en vacío y transitorios del trafo. Eso queda como **Fase 3b**.

| Tema                                                | Dónde aparece                                                    | Estado                                                     |
| --------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------- |
| Motor derivación: E, Te vs. par útil, η, balance    | Parcial 2025-12-02 A, parcial 2024-12-03 B, ejercicio resuelto 1 | **Simulador** `/simuladores/maquinas-de-continua` + apunte |
| Generador compuesto largo/corto                     | Final 2024-07-22 (teórico), ejercicio resuelto 4                 | **Simulador** + apunte                                     |
| Curva de vacío, autoexcitación, dimensionado        | Parcial 2025-12-02 B (teórico 1), ejercicio resuelto 5           | **Simulador** + apunte                                     |
| Motor serie: estabilidad con curvas mecánicas       | Parcial 2026-12-01 A (teórico 1)                                 | Pendiente (apunte + curvas par-velocidad)                  |
| Motor derivación con tensión reducida               | Parcial 2023-12-19 (teórico 2): U/2, If y potencia constantes    | Pendiente (con ra ≠ 0 puede no tener solución)             |
| Arrollamiento del inducido (desarrollo, escobillas) | Final 2021-03-10 pregunta 2 (6 ranuras, 2 polos, imbricado)      | Pendiente (dibujo; apunte)                                 |
| Reacción de armadura, característica externa        | Final 2024-07-22 (gráfico de características externas)           | Pendiente                                                  |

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

| Tema                                                                           | Estado                                                |
| ------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Grupo de conexión, índice horario, fases y líneas en AT y BT                   | **Simulador `/simuladores/trafo-trifasico`** + apunte |
| Carga monofásica entre dos fases (Yd11), fase–neutro (Dy5), fase abierta (Dy5) | **Simulador** + apunte                                |
| Autotransformador reductor: fem, fmm, corrientes, tensiones, potencias         | Pendiente (2025-12-02 A, teórico 1)                   |
| Banco Y-Δ de monofásicos en vacío, triángulo abierto y cerrado                 | Pendiente (2025-12-02 A, teórico 2)                   |
| Conexión Scott                                                                 | Pendiente (2026-12-01 A, teórico 2)                   |
| Transitorio de cortocircuito y de conexión en vacío                            | Pendiente (3 parciales 2, teórico)                    |
| Parámetros del circuito equivalente trifásico (ensayos e instrumentos)         | Pendiente (2024-12-03 B, teórico 1)                   |

Limitaciones del modelo: no hay impedancia ni corriente de vacío, así que no calcula regulación ni la tensión que se desplaza con carga desequilibrada; los esquemas de bobinados no se dibujan, solo el fasorial; no incluye las conexiones zigzag ni los grupos de horas pares con triángulo en ambos lados (Dd2, Dd4, ...).

### Transitorios (hecho)

`src/lib/transients.ts`: cortocircuito brusco i = √2·Icc·[sin(θ+α−φcc) − sin(α−φcc)·e^(−θ/tanφcc)] con ángulo favorable α = φcc y desfavorable α = φcc − 90°, factor de pico κ (contrastado con IEC 60909); conexión en vacío integrando dλ/dθ = sin(θ+α) − r·i(λ) con RK4 y una curva de saturación lineal con codo.

Los enunciados son teóricos, sin números. Los tests contrastan la solución analítica contra una integración numérica independiente (RK4 de la ecuación diferencial), la condición favorable (sin aperiódica), el pico de 24,1·In con κ = 1,36 del trafo de 500 kVA, flujo máximo 2 + λr, el caso lineal con resistencia contra su forma cerrada, y que el flujo remanente de signo opuesto reduce la corriente.

Matiz: α = φcc − 90° maximiza la componente aperiódica inicial (teoría de los apuntes), pero el pico total máximo ocurre en un ángulo apenas distinto (24,4 vs 24,1·In con el trafo de 500 kVA, 1,4 % más).

Datos ilustrativos: codo, L de saturación e I0 de la conexión en vacío no vienen de ningún examen. Es un modelo simple de saturación, no una curva B-H real, y no modela el flujo remanente que queda después de desconectar.

### Autotransformador (hecho)

`src/lib/autotransformer.ts`: reductor ideal, monofásico o trifásico en estrella. I1 = I2/a, Ic = I2 − I1, fem serie/común, S_ind = S·(1 − 1/a), S_cond = S/a y ucc_auto = ucc·(1 − 1/a). El enunciado (2025-12-02 A, teórico 1) pide las ecuaciones sin números: los tests verifican las identidades (equilibrio de fmm, las dos partes transforman la misma potencia, fem por espira igual) y la ucc se contrasta con la caída de tensión en la parte serie. Los ejemplos numéricos son propios. No modela impedancia ni pérdidas por separado; la relación de ucc supone los mismos bobinados conectados como transformador de dos bobinados.

Orden sugerido para lo que queda: banco Y-Δ de monofásicos en vacío (triángulo abierto y cerrado) y conexión Scott.
