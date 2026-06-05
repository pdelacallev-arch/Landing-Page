# SKILL: Actualizar Librería Técnica — Landing Page
## Workspace: `d:\INVESTIGACIONES\PROYECTO LANDING PAGE`

---

## OBJETIVO
Mantener actualizado el archivo `publicaciones.json` cuando el usuario añada, elimine o modifique archivos en las carpetas `assets/cards/` y `documentos/`. El resultado final es un carrusel en la landing page que refleje fielmente el portafolio actual del usuario.

---

## PASO 1 — AUDITAR CAMBIOS EN EL WORKSPACE

### 1.1 Leer el estado actual de publicaciones.json
```
view_file: d:\INVESTIGACIONES\PROYECTO LANDING PAGE\publicaciones.json
```
Toma nota de:
- Cuántos ítems hay registrados (`n_actual`)
- Los `archivoUrl` e `imagenUrl` de cada entrada
- Qué entradas usan `"#"` como archivoUrl (sin documento vinculado)

### 1.2 Escanear la carpeta de imágenes de cards
```
list_dir: d:\INVESTIGACIONES\PROYECTO LANDING PAGE\assets\cards
```
Registra todos los archivos encontrados en orden **alfanumérico** (ese es el orden del carrusel).  
El número de cards encontradas define el número total de publicaciones (`n_cards`).

### 1.3 Escanear la carpeta de documentos
```
list_dir: d:\INVESTIGACIONES\PROYECTO LANDING PAGE\documentos
```
Registra todos los archivos encontrados con sus extensiones y nombres completos.

### 1.4 Comparar y detectar cambios
Determina si hubo cambios respondiendo estas preguntas:
- ¿Cambió la cantidad de cards respecto a `n_actual`? → Hay publicaciones nuevas o eliminadas.
- ¿Hay documentos en `documentos/` que no están referenciados en ningún `archivoUrl`? → Hay documentos nuevos sin vincular.
- ¿Hay `archivoUrl` apuntando a archivos que ya no existen en `documentos/`? → Hay vínculos rotos.

Si **no hubo ningún cambio**, informa al usuario y detén la ejecución.

---

## PASO 2 — LEER EL CONTENIDO VISUAL DE CADA CARD

Por cada archivo encontrado en `assets/cards/`, **en orden alfanumérico**:

```
view_file: d:\INVESTIGACIONES\PROYECTO LANDING PAGE\assets\cards\<nombre-del-archivo>.png
```

Al analizar cada imagen extrae:
- **Tipo de proyecto**: ¿Es un plano estructural? ¿Análisis sísmico? ¿BIM? ¿Geotecnia? ¿Metálico? ¿Cimentación?
- **Título visible en la imagen**: Si la card tiene texto de título incorporado, úsalo como base.
- **Herramientas o normas visibles**: ETABS, SAP2000, Revit, E.030, E.060, etc.
- **Fecha**: Si aparece en la card, extráela en formato `YYYY-MM`.
- **Indicios del documento vinculado**: Nombres de proyecto, números de plano, etc.

---

## PASO 3 — VINCULAR CADA CARD CON SU DOCUMENTO

Para cada card (en orden), busca en la lista de archivos de `documentos/` el documento más relacionado según:

| Señal de coincidencia | Ejemplo |
|---|---|
| Nombre similar | `pergola_T2` en card → `memoria_calculo_pergola_T2.pdf` |
| Tipo de proyecto coincide | Card de muro de contención → `MURO_TIPO_*.pdf` |
| Fecha en la card = fecha del archivo | `2024-03` en imagen → archivo más reciente |

**Reglas de vinculación:**
- Si hay coincidencia clara → `"archivoUrl": "./documentos/<nombre-exacto-del-archivo>"`
- Si hay un documento candidato pero no es 100% seguro → vincúlalo igualmente con una nota al usuario.
- Si no hay ningún documento relacionado → `"archivoUrl": "#"` y notifica al usuario que falta el documento.
- Un documento solo puede vincularse a UNA card (no duplicar).
- Los documentos sin card correspondiente → notifica al usuario que les falta una imagen card.

---

## PASO 3.5 — LEER Y EXTRAER INFORMACIÓN TÉCNICA DEL DOCUMENTO (PDF)

Antes de redactar el título y la descripción final, **es obligatorio leer el contenido de las primeras páginas del documento PDF vinculado** para asegurar la precisión técnica y evitar placeholders erróneos. 

Se puede ejecutar un comando de Python para extraer el texto inicial (por ejemplo, usando `pypdf`):
```python
import pypdf
reader = pypdf.PdfReader('documentos/<nombre-del-documento>.pdf')
# Leer páginas iniciales (portada, índice o generalidades)
print(reader.pages[0].extract_text()[:1000])
```

De la lectura del documento se debe extraer obligatoriamente:
- **Título oficial** del proyecto o memoria de cálculo.
- **Ubicación o proyecto institucional** (ej. "I.E. N° 344 Inicial - Ayacucho").
- **Metodologías específicas** (ej. "Interacción Suelo-Estructura", "Modelo de Winkler", "Análisis dinámico modal espectral").
- **Normas peruanas o internacionales aplicadas** (ej. E.030, E.060, E.050, ACI 318).

---

## PASO 4 — GENERAR LAS ENTRADAS DE PUBLICACIONES

Por cada card, construye un objeto JSON con esta estructura:

```json
{
  "id": "PUB-00X",
  "titulo": "<título descriptivo y técnico derivado de la imagen>",
  "categoria": "<categoría según tabla abajo>",
  "categoriaColor": "<color según tabla abajo>",
  "fecha": "<YYYY-MM — de la imagen o del archivo, la más reciente>",
  "descripcion": "<2-3 oraciones técnicas precisas que describan el contenido del documento/proyecto>",
  "archivoUrl": "<./documentos/archivo.ext o # si no existe>",
  "imagenUrl": "./assets/cards/<nombre-exacto-del-archivo-card>",
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4"]
}
```

### Tabla de categorías y colores disponibles:

| Categoría | Color Hex |
|---|---|
| Estructuras | `#1565C0` |
| Sismo | `#BF360C` |
| BIM | `#006064` |
| Geotecnia | `#4E342E` |
| Cimentaciones | `#4A148C` |
| Instalaciones | `#1B5E20` |
| Normativa | `#263238` |
| Metálico | `#37474F` |

Elige la categoría más específica posible según el contenido visual de la card.

### Reglas para redactar el título:
- Máximo 60 caracteres.
- Formato: `"<Tipo de Trabajo> — <Detalle del Proyecto>"`
- Ejemplo: `"Memoria de Cálculo — Pérgola en Voladizo T2"`
- Usa el nombre visible en la imagen si existe.

### Reglas para redactar la descripción:
- Entre 150 y 280 caracteres.
- Menciona: tipo de análisis, normativa aplicada (si es visible), software utilizado (si es visible), y el elemento o proyecto principal.
- Usa terminología técnica de ingeniería estructural en español.

### Reglas para los tags:
- Entre 3 y 5 tags.
- Incluye: norma aplicable (E.030, E.060, etc.), software (ETABS, Revit, SAP2000, etc.), tipo de elemento (Viga, Columna, Zapata, etc.), y tipo de análisis.

---

## PASO 5 — ORDENAR EL ARREGLO

El orden del arreglo en `publicaciones.json` debe seguir exactamente el **orden alfanumérico de los archivos de card**:
- `card-01.png` → `PUB-001` → primer elemento
- `card-02-modal.png` → `PUB-002` → segundo elemento
- `card-03.png` → `PUB-003` → tercer elemento
- Y así sucesivamente.

Reasigna los IDs (`PUB-001`, `PUB-002`, etc.) en el orden correcto, independientemente de los IDs anteriores.

---

## PASO 6 — ESCRIBIR publicaciones.json

```
write_to_file (Overwrite=true):
  d:\INVESTIGACIONES\PROYECTO LANDING PAGE\publicaciones.json
```

Escribe el arreglo JSON completo y válido (sin comentarios, con codificación UTF-8).

---

## PASO 7 — INFORME FINAL AL USUARIO

Presenta un resumen con:

```
### ✅ Librería actualizada — <n_cards> publicaciones

| PUB-ID | Card | Documento vinculado | Estado |
|--------|------|---------------------|--------|
| PUB-001 | card-01.png | nombre-doc.pdf | ✅ Vinculado |
| PUB-002 | card-02.png | # | ⚠️ Sin documento |
...

**Documentos sin card:**
- nombre-doc.pdf → Crea una imagen card para este documento y colócala en assets/cards/

**Documentos no vinculados en esta actualización:**
- nombre-doc.pdf
```

---

## NOTAS IMPORTANTES

1. **No modificar** `index.html`, `app.js`, ni `styles.css` en este proceso.
2. **No eliminar** archivos de `documentos/` ni de `assets/cards/`.
3. Si el usuario tiene archivos `.html`, `.md` o `.pdf` en `documentos/`, todos son válidos como `archivoUrl`.
4. Si una card es una imagen de baja calidad o difícil de interpretar, usa el **nombre del archivo** como fuente adicional de información (por ejemplo, `card-04-contencion.png` → tema: muro de contención).
5. La **URL del servidor local** para previsualización es `http://localhost:3000`.
