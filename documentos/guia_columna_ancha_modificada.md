# Guía de Implementación: Modelo Modificado de Columna Ancha

## Zúñiga-Cuevas & Terán-Gilmore (2006)

Basado en el artículo: *"Evaluación basada en desplazamientos de edificaciones de mampostería confinada"*, Revista de Ingeniería Sísmica No. 74 (2006), pp. 27-48.

---

## 1. Idea Fundamental

Cada muro de mampostería confinada se idealiza como una **columna ancha** cuyas propiedades a **corte** se degradan con la distorsión, mientras que la rigidez a **flexión** se mantiene constante.

```
  Muro real              Columna ancha
  ┌────────┐             ──────────  nodo superior
  │        │             │        │
  │        │     →       │  EI=cte│
  │        │             │ GA(var)│
  └────────┘             ──────────  nodo inferior
```

**Hipótesis clave:** La degradación de rigidez lateral del muro se debe exclusivamente al deterioro de su rigidez a corte (`GA`). La rigidez a flexión (`EI`) no se degrada.

---

## 2. Matriz de Rigidez del Muro Doblemente Empotrado

Para condiciones de doble empotramiento se tiene:

```
{ V }   [ 12EI/h³ + GA/h ,   6EI/h²        ] { u }
{ M } = [   6EI/h²       ,   4EI/h + GA/h/3 ] { θ }
```

Factor de forma α que relaciona flexión y corte:

```
α = 12EI / (GA · h²)          (Ec. 6)
```

La rigidez lateral del muro se expresa como:

```
K_lat = V/u = 1 / (h³/12EI + h/GA)           (Ec. 7)
```

---

## 3. Envolvente de Capacidad (Flores & Alcocer 1995)

Se usa la envolvente trilineal de 3 puntos (ver `guia_envolvente_flores_alcocer.md`):

```
V
↑
Vmax ──────────┬──
│              │
│              │     ← ablandamiento (si aplica)
Vcr ────┬───── │
│       │      │
│       │      │
└───────┴──────┴──────→ δ
       δcr   δmax
```

**Puntos característicos:**
- **P1 (agrietamiento diagonal):** Vcr, δcr — donde se inicia la degradación
- **P2 (resistencia máxima):** Vmax, δmax
- **P3 (capacidad última):** Vult = 0.9·Vmax, δult (post-pico con ablandamiento, o meseta si no hay)

---

## 4. Degradación de Rigidez a Corte

### 4.1 Rigidez de Ciclo (Ecuación 3)

La rigidez lateral total para un ciclo con distorsión DI se obtiene de:

```
1/K_T(DI) = 1/(K_i/K_0) · h³/(12EI) + h/(GA_elástica)
                                    ──────────
                                    solo el término de corte se degrada
```

donde:
- `K_T(DI)` = rigidez de ciclo para distorsión DI
- `K_i/K_0` = factor de degradación de rigidez a corte
- `EI` = rigidez a flexión (constante)
- `GA_elástica` = rigidez a corte inicial (elástica)

### 4.2 Factor de Degradación (Ecuación 4)

Calibrado para mampostería confinada sin refuerzo interior:

```
K_i/K_0 = 1.46 · DI^(-0.1) · 25000    para DI ≤ 0.1    (Ec. 4)
```

donde `DI` = distorsión de entrepiso (adimensional, ej. 0.001 = 0.1%).

### 4.3 Procedimiento para Curva de Capacidad

Para construir la curva de capacidad V(δ) de un muro:

1. Partir de DI = 0 (estado elástico, K_i/K_0 = 1.0)
2. Incrementar DI gradualmente
3. Para cada DI:
   a. Calcular `K_i/K_0` con Ec. 4
   b. Calcular `K_T(DI)` con Ec. 3
   c. Encontrar el punto de intersección de la recta pendiente `K_T` con la envolvente de Flores & Alcocer
   d. Asociar ese punto a la distorsión DI
4. Repetir hasta DI = 0.1 (límite de calibración)

---

## 5. Estados de Daño (Ruiz-García et al. 1998)

| Distorsión (%) | K/K₀ | V/Vmax | Grado de Daño | Descripción |
|---|---|---|---|---|
| 0.04 | 0.80 | 0.50 | Ligero (I) | Fisuras horizontales por flexión |
| 0.13 | 0.35 | 0.85 | Moderado (II–III) | Agrietamiento diagonal de mampostería |
| 0.20 | 0.27 | 0.90 | Fuerte (IV) | Penetración de fisuras en castillos |
| 0.23 | 0.24 | 0.98 | Fuerte (IV) | Grietas en "X" en todos los paneles |
| 0.32 | 0.18 | — | Grave (V) | Aplastamiento del concreto en castillos |

---

## 6. Modelo Histerético de 3 Parámetros Modificado

Para análisis dinámico no lineal se usa el modelo de Cheok, Stone & Kunnath (1998) con parámetros calibrados por Ruiz-García & Miranda (2003):

| Parámetro | Descripción | Valor (mamp. confinada) |
|---|---|---|
| **HC** | Factor de degradación de resistencia | 2.5 |
| **HBD** | Degradación de rigidez por demanda de ductilidad | 0.020 |
| **HBE** | Degradación de energía | 0.040 |
| **HS** | Factor de pinzamiento | 0.010 |

---

## 7. Implementación en OpenSees

### 7.1 Esquema de Modelado

```
nodoSuperior (2 DOF: u, θ)
    │
    │  ElasticBeamColumn (EI constante)
    │  + degradación de GA vía resorte de corte
    │
nodoInferior (2 DOF: u, θ)
```

### 7.2 Estrategia con OpenSees

Para modelar la degradación de GA sin que OpenSees modifique internamente la matriz de rigidez:

**Opción 1: DosElementos en Serie**
```
ResorteCorte (ZeroLength, material Hysteretic/ElasticPP)
    + 
ElasticBeamColumn (EI real)
```

- `GA_electivo(t)` se simula con un resorte `ZeroLength` en la base
- La rigidez del resorte se actualiza en cada paso según `K_i/K_0`
- Ventaja: se puede usar el material `Hysteretic` con los parámetros de Tabla 5
- Desventaja: requiere subdividir y calcular rigidez equivalente

**Opción 2: ElasticBeamColumn + Actualización por Etapas**
- Usar `ElasticBeamColumn` y reemplazar la sección en cada etapa del pushover
- Simple pero no captura histéresis

**Opción 3: Fiber Section Simplificada**
- Sección con fibras: acero en extremos, concreto en el centro
- Modificar módulo de corte del material de mampostería
- Más complejo, mayor realismo

### 7.3 Cálculo de Rigidez Equivalente en Serie

Dado que el modelo requiere: `1/K_T = h³/12EI + h/GA`

```python
# Rigidez lateral elástica inicial
K_elastica = 1 / (h**3/(12*E*I) + h/(G*A))

# Factor de degradación para DI dado
Ki_K0 = 1.46 * (DI**(-0.1)) / 25000   # con DI = drift

# GA efectivo para esa DI
GA_efectivo = Ki_K0 * G * A

# Rigidez del resorte de corte
K_resorte = GA_efectivo / h
```

Para modelar en serie con `ElasticBeamColumn`:

```python
# Se necesita que:
# 1/K_total = 1/K_flexion + 1/K_resorte
# donde K_flexion = 12EI/h³

# Rigidez del resorte (incluye efecto de corte)
K_resorte = 1 / (1/K_total - h**3/(12*E*I))
```

---

## 8. Ejemplo Numérico (del Artículo)

**Edificación:** 4 niveles, 298 Ton, muros de mampostería confinada

**Propiedades modales (modo fundamental):**
- T = 0.233 s
- φᵢ₁ = [0.0749, 0.1437, 0.2005, 0.2400, 0.3870]
- PF₁₁ = 0.8796
- α₁ = 0.787

**Resultados pushover:**
- Cortante de agrietamiento: 78 Ton (DI = 0.039%)
- Cortante máximo: 91.29 Ton (DI = 0.174%)
- Idealización bilineal: Cy = 0.2977 (Sa/g), Cm = 0.3485 (Sa/g)

**Conversión a sistema 1GL:**
```
Sa = V·α / W
Sd = Δ₁ / PF₁₁
```

---

## 9. Contra Crisafulli (Puntales Diagonales)

| Aspecto | Columna Ancha Modificada | Crisafulli (puntales) |
|---|---|---|
| Filosofía | Elemento tipo columna con EI cte, GA variable | Puntales equivalentes de mampostería |
| Degradación | Solo en corte (GA) | Compresión diagonal + corte horizontal |
| Aplicación | Pushover monotónico + cíclico | Principalmente cíclico/dinámico |
| Calibración | Envolvente Flores & Alcocer | Calibración experimental completa |
| Puntal horizontal | No necesita (GA ya incluye corte) | Sí, necesario para histéresis |
| Rigidez | Fácil de actualizar por etapa | No linealidad en los puntales |

---

## 10. Referencias

- Zúñiga-Cuevas, O. y Terán-Gilmore, A. (2006). "Evaluación basada en desplazamientos de edificaciones de mampostería confinada", *Revista de Ingeniería Sísmica*, No. 74, 27-48.
- Flores, L. y Alcocer, S.M. (1995). "Estudio Analítico de Estructuras de Mampostería confinada", Tesis de Maestría, CENAPRED.
- Ruiz-García, J. y Miranda, E. (2003). "Evaluación de los Factores de Reducción de Resistencia por Ductilidad para Estructuras de Mampostería", *Revista de Ingeniería Sísmica*, No. 69, 1-23.
- Cheok, G., Stone, W. y Kunnath, S. (1998). "Seismic Response of Precast Concrete Frames with Hybrid Connections", *ACI Structural Journal*, 5, 527-532.
- Ruiz-García, J., Sánchez, T. y Alcocer, S.M. (1998). "Rehabilitación de Muros de Mampostería Confinada Mediante Malla de Alambre", *XI Congreso Nacional de Ingeniería Estructural*.
