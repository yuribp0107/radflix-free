# RadFlix Free

Versión gratuita, simple y liviana de **RadFlix** pensada exclusivamente para **videos gratuitos de YouTube**, con inicio de sesión gratuito con Gmail (**Firebase Auth**), catálogo administrado desde **Google Sheets** y medición de visitas en **Google Analytics 4**.

---

## Arquitectura 100% Gratuita ($0/mes)

| Qué necesitas | Servicio gratuito | Costo |
|---|---|---|
| Publicar y alojar la web | **GitHub Pages** (`https://yuribp0107.github.io/radflix-free/`) | $0 |
| Agregar o editar videos | **Google Sheets** publicado como CSV (`VITE_SHEET_CSV_URL`) | $0 |
| Pedir Gmail para ver videos y ver quién ingresa | **Firebase Authentication** (Plan Spark, solo Google Sign-In, sin Firestore) | $0 |
| Ver visitas, países y videos más vistos | **Google Analytics 4** (`VITE_GA_MEASUREMENT_ID`) | $0 |

> Cuando agregues nuevas filas en tu Google Sheet, los visitantes verán los nuevos videos de inmediato al recargar la página, sin tener que recompilar ni volver a desplegar el sitio.

---

## Guía rápida paso a paso

### Paso 1: Crear tu catálogo en Google Sheets

1. Descarga el archivo [`plantilla-catalogo.csv`](./plantilla-catalogo.csv) de este repositorio.
2. En Google Drive, crea una hoja nueva de **Google Sheets** y ve a **Archivo → Importar → Subir** para cargar `plantilla-catalogo.csv`.
3. Edita tus videos usando estas columnas:
   - `titulo`: Nombre de la clase o video.
   - `url_youtube`: Enlace HTTPS de YouTube (`watch?v=...`, `youtu.be/...`, `shorts/...`, `live/...`). *(Los enlaces que no sean de YouTube se omiten automáticamente.)*
   - `categoria`: Nombre de la fila/carrusel donde aparecerá (ej. `Radiología Clínica`, `Inteligencia Artificial en Salud`).
   - `nivel`: Nivel sugerido (ej. `Estudiante`, `Tecnólogo / Residente`, `Especialista / IA`).
   - `duracion`: Duración legible (ej. `19:13`).
   - `descripcion`: Resumen breve del video.
   - `destacado`: Escribe `si` en el video principal que quieras mostrar arriba en la portada.
   - `publicado`: Escribe `si` para mostrarlo o `no` para ocultarlo temporalmente sin borrarlo.
   - `miniatura` *(opcional)*: Si lo dejas vacío, se usa automáticamente la miniatura oficial de YouTube.
4. Publica tu hoja como CSV:
   - En Google Sheets, haz clic en **Archivo → Compartir → Publicar en la web**.
   - Elige la pestaña de tu catálogo y cambia **Página web** por **Valores separados por comas (.csv)**.
   - Haz clic en **Publicar** y copia el enlace generado (termina en `output=csv`).

---

### Paso 2: Activar inicio de sesión con Google (Firebase Auth gratis)

1. Entra a [Firebase Console](https://console.firebase.google.com/) y crea un proyecto gratuito (plan **Spark**) o usa uno propio separado.
2. Ve a **Compilation / Build → Authentication → Comenzar → Sign-in method** y activa **Google**.
3. Ve a **Authentication → Settings → Authorized domains** y agrega tu dominio de GitHub Pages:
   - `yuribp0107.github.io`
4. Ve a **Configuración del proyecto (⚙️) → Tus apps → Web (`</>`)**, registra una app web y copia los 4 valores:
   - `apiKey` → `VITE_FIREBASE_API_KEY`
   - `authDomain` → `VITE_FIREBASE_AUTH_DOMAIN`
   - `projectId` → `VITE_FIREBASE_PROJECT_ID`
   - `appId` → `VITE_FIREBASE_APP_ID`

> **¿Cómo ver quién inicia sesión?** Entra en **Firebase Console → Authentication → Users** y verás la lista de correos Gmail, fecha de creación y último acceso.
> **¿Quieres abrir el acceso sin pedir Gmail?** Solo configura la variable `VITE_REQUIRE_AUTH` en `false`.

---

### Paso 3: Activar Google Analytics 4 (ver visitas y videos más vistos)

1. Entra a [analytics.google.com](https://analytics.google.com/), crea una propiedad gratuita y agrega un **Flujo de datos web** con tu URL `https://yuribp0107.github.io/radflix-free/`.
2. Copia tu **ID de medición** (formato `G-XXXXXXXXXX`) para usarlo en `VITE_GA_MEASUREMENT_ID`.

Eventos que la página envía automáticamente a GA4 (sin datos personales):
- `page_view`: visitas a la página.
- `video_play`: cada reproducción con `video_id`, `youtube_id`, `video_title` y `video_category`.
- `login`: inicios de sesión con Google completados.
- `login_gate_shown`: veces que se mostró la pantalla para ingresar con Gmail.
- `search` y `filter_category`: búsquedas y filtros de categoría usados.
- `share`: enlaces de video copiados para compartir.

---

### Paso 4: Conectar las variables en GitHub y activar GitHub Pages

1. En este repositorio de GitHub, ve a **Settings → Secrets and variables → Actions → Variables** y crea estas **Repository variables**:
   - `VITE_SHEET_CSV_URL` = tu URL CSV de Google Sheets
   - `VITE_GA_MEASUREMENT_ID` = tu `G-XXXXXXXXXX`
   - `VITE_FIREBASE_API_KEY` = tu `apiKey` de Firebase
   - `VITE_FIREBASE_AUTH_DOMAIN` = tu `authDomain` de Firebase
   - `VITE_FIREBASE_PROJECT_ID` = tu `projectId` de Firebase
   - `VITE_FIREBASE_APP_ID` = tu `appId` de Firebase
   - `VITE_REQUIRE_AUTH` = `true` (o `false` si prefieres acceso sin login)
2. Ve a **Settings → Pages** y en **Build and deployment → Source** selecciona **GitHub Actions**.
3. Ve a la pestaña **Actions**, abre **Deploy RadFlix Free to GitHub Pages** y haz clic en **Run workflow** para publicar con tus variables nuevas.

Tu sitio quedará disponible en:
**`https://yuribp0107.github.io/radflix-free/`**

---

## Desarrollo local

```bash
cp .env.example .env.local
npm install
npm run dev
```

Validaciones:

```bash
npm run lint
npm test
npm run build
```
