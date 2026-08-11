# Módulo de IA — Recomendaciones y Análisis de Demanda

Explicación técnica de la inteligencia artificial implementada en el marketplace
agrícola. Cubre las 5 funcionalidades pedidas:

1. Recomendación básica de productos
2. Análisis simple de demanda
3. Recomendaciones por comportamiento
4. Motor básico de recomendaciones
5. Explicación técnica de la IA implementada (este documento + endpoint `/recommendations/engine`)

---

## 1. Enfoque general

La IA se divide en **dos capas independientes**, una decisión de diseño
deliberada:

| Capa | Técnica | Dónde corre | Coste |
|------|---------|-------------|-------|
| **Motor de recomendación** (ranking) | Machine Learning clásico: filtrado colaborativo + filtrado basado en contenido + popularidad | SQL sobre PostgreSQL + aritmética en Node | $0 |
| **Capa de lenguaje natural** (explicación) | LLM (Google Gemini) | API externa, opcional | Pago por uso / free tier |

> **Idea clave:** el *ranking* NO depende del LLM. Para recomendar productos, el
> ML clásico es más preciso, rápido y barato que un LLM. El LLM solo traduce los
> motivos deterministas del motor a una frase amigable. Si no hay API key, el
> motor sigue funcionando al 100% y las explicaciones usan una plantilla.

Esto se refleja en el código: el motor (`RecommendationsService`) y el proveedor
de IA (`AiProvider`) están desacoplados por una interfaz e inyección de
dependencias (token `AI_PROVIDER`).

---

## 2. Arquitectura (NestJS)

```
recommendations/
├── controller/recommendations.controller.ts   # endpoints REST
├── services/recommendations.service.ts         # MOTOR (features 1,3,4)
├── repositories/recommendations.repository.ts  # señales SQL (feature 2)
├── ai/
│   ├── ai-provider.interface.ts                # contrato del LLM (swappable)
│   └── gemini.ai-provider.ts                   # implementación Gemini (feature 5)
└── dto/                                         # tipos de query y respuesta
```

Sigue el mismo patrón que el resto del backend (controller / service / repository
+ interfaces + tokens de DI).

---

## 3. Las señales (feature 2 — análisis de demanda)

El repositorio calcula, con SQL de agregación sobre `order` + `order_item`, las
"señales" que alimentan tanto el análisis de demanda como el motor. Solo cuentan
las órdenes realmente vendidas (`PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`):
carritos pendientes y cancelados se ignoran.

- **`productDemand`** — unidades, pedidos e ingresos por producto (best-sellers).
- **`categoryDemand`** — demanda agregada por categoría.
- **`demandTrend`** — tendencia mensual (`date_trunc('month', ...)`).
- **`userPurchasedProductIds`** / **`userCategoryAffinity`** — historial del usuario.
- **`coPurchasedProducts`** — productos comprados en las mismas órdenes
  (self-join de `order_item`): la base del filtrado colaborativo.

Endpoint: `GET /recommendations/demand?from=&to=&topLimit=` (rol admin/seller).

---

## 4. El motor (features 1, 3 y 4)

El motor normaliza cada señal a `0..1` y las combina con pesos fijos y
transparentes (expuestos en `GET /recommendations/engine`).

### 4.1 Recomendación básica — populares (feature 1)
`GET /recommendations/popular` — best-sellers por unidades vendidas, con relleno
de productos destacados (mejor valorados) para cold start. Es la recomendación de
la home y el fallback para usuarios anónimos.

### 4.2 Recomendación básica — similares / basado en contenido (feature 1)
`GET /recommendations/products/:id/similar` — para un producto "semilla" puntúa
el catálogo por similitud de contenido:

```
score = 0.50 · misma_categoría
      + 0.25 · cercanía_de_precio      (1 − |Δprecio| / precio_semilla)
      + 0.15 · popularidad
      + 0.10 · rating
```

### 4.3 Comportamiento + motor híbrido (features 3 y 4)
`GET /recommendations/for-me` (requiere auth) — combina filtrado colaborativo,
afinidad de categoría del usuario y popularidad:

```
score = 0.50 · co-compra        (filtrado colaborativo: comprado-junto-con)
      + 0.30 · afinidad_categoría (del historial del usuario)
      + 0.20 · popularidad
```

Excluye lo que el usuario ya compró y, en cold start (sin historial), cae
elegantemente a populares. Cada producto recomendado incluye `reasons[]`
deterministas (p. ej. *"Comprado junto con tus productos"*, *"Misma categoría:
Frutas"*) — esto es lo que la capa de IA explica.

---

## 5. La capa de IA / LLM (feature 5)

`AiProvider` es la interfaz que abstrae el LLM. La implementación actual,
`GeminiAiProvider`, llama a la **REST API de Google Gemini** con `fetch` nativo
(sin dependencias npm nuevas):

- Modelo por defecto: `gemini-2.0-flash` (configurable con `GEMINI_MODEL`).
- El prompt está "aterrizado": le pasa SOLO los motivos del motor y le pide
  parafrasearlos, evitando alucinaciones.
- **Degradación segura:** si no hay `GEMINI_API_KEY`, o si la llamada falla o
  expira, devuelve una explicación por plantilla. Nunca lanza error ni rompe el
  endpoint de recomendaciones.

Para activar explicaciones se pasa `?explain=true` a cualquier endpoint de
producto; la respuesta incluye `explanation` y `explanationBy` (`gemini` | `mock`).

### Cómo cambiar de proveedor
Crear otra clase que implemente `AiProvider` (p. ej. `ClaudeAiProvider`) y
cambiar el binding del token `AI_PROVIDER` en `recommendations.module.ts`. Nada
más cambia: el motor no conoce el proveedor.

### Configuración
```bash
GEMINI_API_KEY=           # vacío = modo mock (sin coste, plantilla)
GEMINI_MODEL=gemini-2.0-flash
GEMINI_TIMEOUT_MS=8000
GEMINI_MOCK=              # true = fuerza mock aunque haya key; false = fuerza
                          # llamada real; vacío = decide según haya key o no
```

**Mock en dev, real en producción.** `GEMINI_MOCK` tiene prioridad sobre la
key, así que el flujo recomendado es:

| Entorno    | `GEMINI_API_KEY` | `GEMINI_MOCK` | Resultado                   |
| ---------- | ---------------- | ------------- | --------------------------- |
| Desarrollo | (la key real)    | `true`        | plantilla, sin coste ni red |
| Producción | (la key real)    | sin definir   | llamada real a Gemini       |

El `.env` local (gitignored) lleva `GEMINI_MOCK=true`; el entorno de producción
simplemente no define la variable. `explanationBy` en la respuesta dice cuál de
los dos se usó (`mock` | `gemini`), que es la forma rápida de verificarlo.

---

## 6. Endpoints

| Método | Ruta | Acceso | Feature |
|--------|------|--------|---------|
| GET | `/recommendations/popular` | público | 1 |
| GET | `/recommendations/products/:id/similar` | público | 1 |
| GET | `/recommendations/for-me` | autenticado | 3, 4 |
| GET | `/recommendations/demand` | admin/seller | 2 |
| GET | `/recommendations/engine` | público | 5 |

Parámetros comunes: `limit` (1–50), `explain` (bool). Demanda: `from`, `to`,
`topLimit`.

---

## 7. Integración en el frontend (Next.js)

- `lib/services/recommendations-http.ts` — cliente de todos los endpoints.
- `components/products/RecommendationsSection.tsx` — bloque reutilizable que
  muestra la explicación de IA + la grilla de productos.
- Página de producto → "Productos similares" (feature 1, contenido).
- Tienda (`/store`) → "Recomendados para ti" (features 3/4, con fallback).
- Ventas (`/orders/sales`) → `DemandPanel` con el análisis de demanda (feature 2).

---

## 8. Limitaciones y posibles mejoras

- La similitud de contenido usa categoría + precio. Para similitud semántica por
  descripción, el paso natural es **embeddings + `pgvector`** (extensión de
  Postgres); `AiProvider` puede ampliarse con un método `embed()` sin tocar el
  motor.
- El filtrado colaborativo es item-item simple; con más datos se puede pasar a
  factorización de matrices.
- La popularidad se calcula on-the-fly; a mayor escala conviene materializarla
  (vista materializada o tabla de agregados refrescada por cron).
