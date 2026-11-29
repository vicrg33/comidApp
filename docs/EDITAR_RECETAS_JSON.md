# Tutorial: añadir o editar recetas directamente en el JSON

Puedes añadir recetas editando el archivo compartido y subiéndolo a GitHub. La aplicación recibirá los cambios mediante su sincronización; **no hace falta volver a publicar la web en GitHub Pages**.

## 1. Qué archivo debes editar

Desde la carpeta del proyecto:

```text
D:\comidApp\nuestro_menu\data\shared.json
```

En GitHub es [data/shared.json de vicrg33/comidApp](https://github.com/vicrg33/comidApp/blob/main/data/shared.json), en la rama **main**.

Este archivo contiene todos los datos compartidos. Para las recetas, las partes relevantes son:

| Parte del JSON | Contenido |
|---|---|
| `recipes.recipes` | Lista de recetas. Aquí añades o editas cada receta. |
| `recipes.categories` | Categorías disponibles. Las categorías de cada receta deben existir aquí. |
| `recipes.seedBatches` | Registro de carga de ejemplos. Consérvalo. |
| `menu` | Personas por defecto, semanas, platos planificados y compra. Consérvalo al editar recetas. |

No sustituyas el documento completo por una lista de recetas: conserva su estructura, los campos `schemaVersion` y los demás datos. Nunca escribas tokens ni credenciales en este archivo.

## 2. Prepara los datos y descarga la última versión

1. En los navegadores o móviles que estén usando la aplicación, termina las ediciones, pulsa **Sincronizar ahora** y espera **Guardado en GitHub**.
2. Cierra las pestañas o la aplicación en ambos dispositivos mientras editas el JSON. Así evitas que escriban otra versión durante el proceso.
3. Abre PowerShell y ejecuta:

```powershell
Set-Location D:\comidApp\nuestro_menu
git status --short
git diff --cached --name-only
```

Si hay una edición local previa de `data/shared.json` o archivos preparados para otro commit, revísalos antes de continuar. No los descartes ni mezcles con este trabajo sin revisarlos.

Descarga la última versión:

```powershell
git pull --ff-only origin main
```

Si falla, detente y revisa el mensaje. Si aún no tienes el archivo local, este paso lo descargará siempre que ya exista en GitHub.

## 3. Añade las recetas dentro de `recipes.recipes`

Abre `data/shared.json` en tu editor. Busca el objeto `recipes` y, dentro de él, la lista `recipes`:

```text
recipes
  ├─ recipes       ← lista que contiene las recetas
  ├─ categories    ← categorías disponibles
  └─ seedBatches   ← conservar
```

Añade cada receta como un nuevo objeto dentro de esa lista, separado del anterior por una coma. Este es un ejemplo completo de estructura; sustituye sus valores por los de tu receta:

```json
{
  "id": "receta-nueva-001",
  "name": "Nombre de la receta",
  "categories": ["Otros"],
  "minutes": 30,
  "servings": 4,
  "kcal": 400,
  "macrosGrams": [25, 50, 11.11],
  "ingredients": [
    {
      "name": "ingrediente de ejemplo",
      "quantity": 400,
      "unit": "g"
    },
    {
      "name": "sal",
      "quantity": null,
      "unit": "al gusto"
    }
  ],
  "steps": [
    "Primer paso de preparación.",
    "Segundo paso de preparación."
  ]
}
```

Ten en cuenta estas reglas:

- **`id`:** único para cada receta. Para cinco recetas nuevas, usa cinco identificadores distintos. Al editar una receta existente, conserva su identificador.
- **`categories`:** una o varias categorías ya presentes en `recipes.categories`. Si añades una nueva, inclúyela también en esa lista, sin duplicados ni variantes de mayúsculas.
- **`minutes` y `servings`:** valores mayores que cero. `servings` son las raciones originales a las que corresponden los ingredientes.
- **`kcal`:** calorías **por ración**, mayores que cero.
- **`macrosGrams`:** gramos por ración en este orden: **proteínas, hidratos, grasas**. Ya no introduzcas porcentajes. Por ejemplo, con 400 kcal y `[25, 50, 11.11]`, la energía aproximada de los macros es 100 + 200 + 100 = 400 kcal.
- **`macros`:** campo antiguo de porcentajes, conservado temporalmente para que versiones anteriores de la web puedan leer el archivo. La aplicación lo calcula a partir de `macrosGrams`; no lo edites ni lo uses en recetas nuevas. Si una receta antigua solo tiene `macros`, la aplicación la convierte con las kcal por ración.
- **`nutritionEstimate`:** si existe, conserva sus gramos acumulados para la receta completa; no los copies a `macrosGrams`, que siempre son por ración.
- **`ingredients`:** al menos uno, con nombre, cantidad positiva y unidad. Para `al gusto`, usa `quantity: null`. Reutiliza los nombres de ingredientes existentes cuando sean el mismo producto.
- **`steps`:** al menos un paso, sin textos vacíos.

Unidades admitidas: `g`, `kg`, `ml`, `L`, `unidades`, `cucharada`, `cucharadita`, `taza`, `al gusto`. Respeta las mayúsculas de `L`.

Si quieres generar un identificador nuevo en vez de escribirlo tú:

```powershell
node -e "console.log(require('node:crypto').randomUUID())"
```

Copia el resultado en el campo `id`. Repite el comando para cada receta nueva.

Guarda el archivo en **UTF-8**. JSON exige comillas dobles, números con punto decimal y ninguna coma después del último elemento. No admite comentarios.

## 4. Valida el archivo antes de subirlo

Desde la misma carpeta del proyecto, ejecuta esta línea completa:

```powershell
node --input-type=module -e "import fs from 'node:fs'; import {validateShared} from './src/shared-state.js'; validateShared(JSON.parse(fs.readFileSync('data/shared.json','utf8'))); console.log('Datos válidos');"
```

El resultado esperado es:

```text
Datos válidos
```

Este comando comprueba la sintaxis JSON y las reglas del modelo compartido: recetas, categorías, identificadores duplicados, menús y compra. No modifica el archivo ni calcula valores nutricionales a partir de ingredientes.

Si muestra un error, corrígelo antes de continuar. La validación no confirma que las instrucciones culinarias o las kcal introducidas sean correctas: esos datos los introduces tú.

## 5. Revisa y publica con el comando único

Revisa qué has cambiado:

```powershell
git diff -- data/shared.json
```

Al añadir recetas, comprueba que se conservan las anteriores y que no has eliminado ni alterado accidentalmente el menú o la compra.

Con el índice de Git vacío (sin archivos preparados de otro trabajo), ejecuta:

```powershell
node scripts/subir-github.mjs
```

El comando valida el JSON, recoge avances remotos cuando es seguro, prepara los cambios de código y datos, crea un commit y hace push. No repite la importación del CSV ni reclasifica automáticamente. Espera a que termine correctamente. Usa la autenticación normal de Git; no pongas el PAT de la aplicación en comandos, archivos ni URLs. Más opciones en [REEMPLAZAR_RECETARIO.md](REEMPLAZAR_RECETARIO.md).

Si el push se rechaza porque GitHub tiene cambios más recientes, **no uses `--force`**. Hay que integrar ambas versiones conservando los datos. Detente y revisa el error antes de ejecutar más comandos.

## 6. Comprueba las recetas en la aplicación

1. Abre de nuevo la aplicación, conectada al mismo repositorio.
2. Cierra cualquier formulario y pulsa **Sincronizar ahora**.
3. Espera la confirmación y abre **Recetario**.
4. Busca las recetas nuevas y abre sus detalles para comprobar ingredientes, pasos y macronutrientes.
5. Comprueba también el segundo dispositivo.

La aplicación también consulta los cambios al abrir, volver a ella y cada 30 segundos mientras está visible y puede sincronizar. No necesita un nuevo despliegue de Pages para recibir las recetas.

Editar una receta del recetario **no cambia los platos ya planificados**: los menús conservan su copia. Las próximas incorporaciones al menú usarán la receta editada.

## Resumen del recorrido

```text
Sincronizar y cerrar la aplicación en ambos dispositivos
→ git pull --ff-only origin main
→ editar data/shared.json, dentro de recipes.recipes
→ validar
→ revisar el diff
→ node scripts/subir-github.mjs
→ abrir la aplicación y sincronizar
```

Para conexión, tokens y resolución de conflictos, consulta [Conexión con GitHub](GITHUB.md).
