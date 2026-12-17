Actúa como un arquitecto de software senior y diseñador UI/UX especialista en aplicaciones web minimalistas con React, TypeScript, Tailwind CSS y Firebase (Auth + Firestore + Firebase Hosting).

Tu tarea es construir desde cero la aplicación web completa para **Titans Flag Football** (equipo dominicano de Flag Football ubicado en Santo Domingo, República Dominicana), lista para conectarse al proyecto de Firebase **`titans-flag-football`** y desplegarse directamente en **Firebase Hosting** desde este repositorio.

---

### 1. STACK TECNOLÓGICO Y ARQUITECTURA
- **Frontend:** React 18 + TypeScript + Vite.
- **Estilos:** Tailwind CSS + `lucide-react` para iconografía limpia.
- **Gráficos:** `recharts` (gráficos minimalistas y responsivos).
- **Enrutamiento:** `react-router-dom` (con soporte SPA configurado en `firebase.json`).
- **Backend / Auth / DB / Hosting:** Firebase SDK modular (`firebase/app`, `firebase/auth`, `firebase/firestore`) y Firebase Hosting clásico (plan Spark).
- **Idioma de toda la interfaz:** Español (República Dominicana). Moneda: Pesos Dominicanos (`RD$`).

---

### 2. IDENTIDAD VISUAL Y VARIANTES DE TEMA (CLARO Y OSCURO)
El diseño debe ser **minimalista, sobrio, atlético y elegante**, transmitiendo responsabilidad, dedicación, pasión y compromiso, sin animaciones exageradas ni elementos recargados.

**Paleta oficial:**
- Negro profundo: `#0A0A0A` / `#111111`
- Blanco puro: `#FFFFFF`
- Gris neutro / superficies: `#F5F5F5`, `#E5E5E5`, `#737373` (claro) y `#171717`, `#262626`, `#A3A3A3` (oscuro)
- Rojo carmesí (acento oficial): `#C81E2B`

**Requerimiento especial de visualización de temas:**
El usuario quiere comparar cómo se ve la página tanto con **fondo blanco** como con **fondo negro**. Implementa un sistema de tema dual limpio:
- Crea un selector visible y discreto en la barra superior (también soportando `?tema=claro` y `?tema=oscuro` en la URL) que cambie **toda la web** entre:
  1. **Versión Fondo Blanco (Minimalista Editorial):** Fondo `#FFFFFF`, tipografía `#0A0A0A`, tarjetas con borde fino `#E5E5E5` y línea superior roja `#C81E2B`, acentos negros y rojos.
  2. **Versión Fondo Negro (Élite Nocturno):** Fondo `#0A0A0A`, tarjetas `#141414` con borde `#262626`, tipografía `#FFFFFF` / `#D4D4D4`, acentos rojos `#C81E2B`.
- **Manejo del Logo (`/logo-titans.png`):** El archivo del logo tiene fondo negro y símbolo/texto blanco.
  - En modo **oscuro**, muéstralo integrado de forma natural sobre `#0A0A0A`.
  - En modo **claro**, muéstralo dentro de un emblema/contenedor negro elegante con bordes sutiles para que luzca como parte intencional del diseño.

---

### 3. PÁGINA PÚBLICA (DEMOSTRATIVA + PATROCINADORES)
Debe reflejar fielmente la identidad y contenido oficial del equipo (sin fotos de stock falsas; usa tipografía, retículas limpias e íconos):

1. **Navbar minimalista:**
   - Logo + "TITANS FLAG FOOTBALL"
   - Enlaces suaves: `Nosotros`, `Diferencial`, `Patrocinios`, `Contacto`
   - Selector rápido de tema (`Claro` / `Oscuro`)
   - Botón claro y elegante: `Tesorería / Acceso Equipo`
2. **Hero Section:**
   - Emblema de Titans (`/logo-titans.png`)
   - Título: `TITANS FLAG FOOTBALL`
   - Subtítulo / Pilares: `Fuerza · Disciplina · Liderazgo`
   - Descripción breve: Equipo dominicano de Flag Football nacido para competir al más alto nivel, formar atletas íntegros y representar a República Dominicana en torneos nacionales e internacionales.
   - Botón CTA principal: `Conocer más` y secundario: `Patrocinar al equipo`
3. **Quiénes Somos + Estadísticas del Equipo:**
   - Historia breve: Proyecto bajo la dirección de **Roberto Ramirez**, construido desde cero con identidad propia y metas ambiciosas rumbo al nivel élite e internacional.
   - Bloques de estadísticas (exclusivamente estos 4 datos, cargados desde un archivo centralizado `src/config/teamData.ts` fácil de editar):
     - `Año de fundación`
     - `Atletas activos`
     - `Seguidores en redes`
     - `Torneos por temporada`
   - Tarjetas de los 3 pilares: **Fuerza**, **Disciplina**, **Liderazgo**.
   - **Misión y Visión** en dos columnas limpias.
4. **Lo que nos diferencia (6 puntos numerados 01 al 06):**
   - `01` Una cultura de fuerza y disciplina
   - `02` Liderazgo con dirección clara
   - `03` Formamos personas, no solo jugadores
   - `04` Marca profesional desde el primer día
   - `05` Conexión con nuestra comunidad
   - `06` Mirada internacional
5. **Patrocinadores (Beneficios y Niveles):**
   - 6 tarjetas de beneficios: Visibilidad de marca, Presencia digital, Asociación positiva, Activaciones en eventos, Comunidad activa y fiel, Responsabilidad social.
   - Tabla comparativa limpia de niveles: **Titán**, **Oro** y **Plata** (presencia en uniforme, indumentaria, banner, redes, material digital/POP, activaciones, naming y reporte). **No mostrar montos en RD$** en esta tabla por ahora; incluir nota de que también se aceptan patrocinios en especie y paquetes a medida.
6. **Contacto y Footer:**
   - Responsable del proyecto: **Roberto Ramirez**
   - Teléfono / WhatsApp directo (`https://wa.me/18299280528`): **+1 (829) 928-0528**
   - Instagram oficial: `https://www.instagram.com/titans.002/` (`@titans.002`)
   - Ubicación: Santo Domingo · República Dominicana
   - *(No incluir correo electrónico del equipo todavía).*

---

### 4. AUTENTICACIÓN, PERSISTENCIA Y CONTROL DE USUARIOS
- **Login exclusivo con Google:** Usar `GoogleAuthProvider` (`signInWithPopup`). **No incluir** formularios de correo/contraseña ni registro manual.
- **Recordar sesión:** Configurar explícitamente `setPersistence(auth, browserLocalPersistence)` para mantener la sesión iniciada en el mismo dispositivo.
- **Admin Maestro único:** `miki.inf.93@gmail.com`.
- **Flujo de aprobación obligatorio:**
  - Al iniciar sesión con Google, se crea o actualiza un documento en `users/{uid}` con: `uid`, `email`, `displayName`, `photoURL`, `createdAt`, `lastLoginAt`.
  - Si `email === "miki.inf.93@gmail.com"`, su documento se crea/mantiene automáticamente con `status: "approved"` y `role: "admin"`.
  - Cualquier otro correo se crea con `status: "pending"` y `role: "member"`.
  - Si el usuario tiene `status === "pending"` o `"rejected"`, **no puede ver ningún dato de tesorería**; solo ve una pantalla limpia indicando: *"Tu solicitud de acceso está pendiente de aprobación por el administrador del equipo"* con botón de Cerrar sesión.
  - **Permisos:**
    - **Admin (`miki.inf.93@gmail.com`):** Control total (aprobar/rechazar usuarios, crear/editar/desactivar jugadores del roster, registrar/editar/eliminar ingresos y egresos, ajustar configuración).
    - **Miembro aprobado (`status: "approved"`, `role: "member"`):** **Solo lectura**. Puede ver todo el resumen de tesorería, el balance total, los gráficos históricos desde el día 1, los aportes por jugador y todo el historial de movimientos, pero todos los botones de crear/editar/eliminar/aprobar están ocultos para él y bloqueados en Firestore Rules.

---

### 5. MÓDULO DE TESORERÍA (`/tesoreria`)
Interfaz clara, minimalista y 100% usable desde celular y escritorio.

#### Reglas de negocio exactas:
1. **Cuota mensual fija:** `RD$ 2,000` por jugador activo (guardada en `settings/treasury` con valor inicial `2000`).
2. **Saldo inicial:** `RD$ 6,000` con fecha **30 de noviembre de 2026** (`2026-11-30`), concepto *"Saldo inicial de caja"*. Debe sumarse al balance histórico total desde el día 1 sin distorsionar las cuotas individuales de diciembre en adelante.
3. **Gestión manual del Roster de Jugadores (`players`):**
   - El admin crea, edita o activa/desactiva jugadores manualmente (nombre completo, posición/número opcional, teléfono opcional, `active: boolean`, `startMonth: "YYYY-MM"`).
   - No depende de que el jugador haya iniciado sesión con Google.
4. **Fecha de corte mensual:**
   - La fecha límite de aporte es el **día 30 de cada mes** (y en **febrero**, el último día del mes: 28 o 29).
   - Mostrar un indicador visual claro del estado de corte del mes seleccionado.
5. **Pagos parciales y Movimientos (`transactions`):**
   - Cada movimiento tiene:
     - `type`: `"income"` (Ingreso / Aporte) | `"expense"` (Egreso / Salida) | `"initial_balance"` (Saldo inicial)
     - `amount`: monto en RD$ (permite pagos parciales, ej. `RD$ 500`, `RD$ 1,000`, `RD$ 2,000`)
     - `date`: fecha (`YYYY-MM-DD`)
     - `targetMonth`: mes al que aplica el aporte (`YYYY-MM`, obligatorio en cuotas de jugador)
     - `playerId` y `playerName`: si corresponde a un jugador (o ingreso general si es patrocinio/rifa/extra)
     - `category`: `"Cuota mensual"`, `"Saldo inicial"`, `"Ingreso extra"` | `"Cancha"`, `"Equipamiento"`, `"Torneo / Arbitraje"`, `"Uniformes"`, `"Hidratación"`, `"Otro"`
     - `description`: nota/detalle
     - `createdByEmail`, `createdByName`, `createdAt`
6. **KPIs y Cálculos en tiempo real:**
   - **Total guardado en caja (Balance Global):** `(Saldo inicial + Todos los ingresos históricos) - Todos los egresos históricos`.
   - **Total ingresado** y **Total salido (egresos)** (del mes e histórico).
   - **Resumen del mes seleccionado (selector Mes/Año):**
     - **Recaudado en cuotas del mes:** suma de aportes con `targetMonth === mesSeleccionado`.
     - **Meta esperada del mes:** `jugadores activos para ese mes * RD$ 2,000`.
     - **Porcentaje de aportes (%):** `(Recaudado en cuotas / Meta esperada) * 100`.
     - **Tabla de jugadores para el mes seleccionado:**
       - Nombre del jugador
       - Monto aportado ese mes (`RD$ X`)
       - Monto pendiente (`RD$ max(0, cuota - aportado)`)
       - Estado (`Al día`, `Parcial`, `Pendiente`)
       - Al hacer clic en un jugador, mostrar su historial completo y **total histórico aportado**.
7. **Gráficos desde el Día 1 (`recharts`):**
   - Gráfico de barras comparativo mensual: **Ingresos vs. Egresos** desde noviembre 2026 en adelante.
   - Gráfico de evolución del **Balance acumulado** y/o **% de cumplimiento mensual**.
8. **Historial de Movimientos:**
   - Lista filtrable por tipo (Todos / Ingresos / Egresos), mes y buscador por jugador o concepto.

---

### 6. COMPARTIR POR WHATSAPP (COBRO DE APORTES)
En `/tesoreria`, incluir un botón **"Compartir pendientes por WhatsApp"**:
- Abre `https://wa.me/?text=...` (y ofrece botón secundario "Copiar mensaje") con un texto limpio y listo para el grupo del equipo:
  - Encabezado: **Titans Flag Football — Recordatorio de Aportes (Mes)**
  - Referencia a la fecha de corte (día 30 / fin de mes).
  - Lista de jugadores activos con saldo pendiente en el mes seleccionado, mostrando **Nombre + Monto que debe cada uno** (ej. `- Juan Pérez: debe RD$ 2,000`, `- Carlos Díaz: debe RD$ 1,000`).
  - Si todos están al día, mensaje confirmando 100% de cumplimiento.
  - Enlace directo a `${window.location.origin}/tesoreria` indicando que requiere iniciar sesión con su cuenta de Google autorizada (modo solo lectura).

---

### 7. MODELO DE FIRESTORE Y REGLAS DE SEGURIDAD (`firestore.rules`)
Crea `firestore.rules` en la raíz del proyecto con reglas estrictas:
- `isSignedIn()`: `request.auth != null`
- `isMasterAdmin()`: `isSignedIn() && request.auth.token.email == 'miki.inf.93@gmail.com' && request.auth.token.email_verified == true`
- `isApprovedUser()`: `isSignedIn() && (isMasterAdmin() || (exists(/databases/$(database)/documents/users/$(request.auth.uid)) && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.status == 'approved'))`
- `users/{userId}`:
  - `read`: `isMasterAdmin() || (isSignedIn() && request.auth.uid == userId)`
  - `create`: `isSignedIn() && request.auth.uid == userId && (isMasterAdmin() || (request.resource.data.status == 'pending' && request.resource.data.role == 'member'))`
  - `update`: `isMasterAdmin()` (o el propio usuario actualizando solo `displayName`, `photoURL`, `lastLoginAt` sin modificar `status` ni `role`).
  - `delete`: `isMasterAdmin()`
- `players/{id}`, `transactions/{id}`, `settings/{id}`:
  - `read`: `isApprovedUser()`
  - `write`: `isMasterAdmin()`

*(Cuando el admin maestro `miki.inf.93@gmail.com` entre por primera vez y no existan datos iniciales, ofrecer un botón de inicialización única segura para crear `settings/treasury` con `2000` y el movimiento de saldo inicial `RD$ 6,000` del `2026-11-30`).*

---

### 8. CONFIGURACIÓN PARA FIREBASE HOSTING Y DOCUMENTACIÓN
Genera todos los archivos listos para compilar y desplegar directo en Firebase:
1. `firebase.json` configurado con:
   - `"hosting"`: `"public": "dist"`, `"ignore": ["firebase.json", "**/.*", "**/node_modules/**"]`, y `"rewrites": [{ "source": "**", "destination": "/index.html" }]` (para que `/tesoreria` funcione al recargar).
   - `"firestore"`: `"rules": "firestore.rules"`.
2. `.firebaserc` con `{ "projects": { "default": "titans-flag-football" } }`.
3. `.env.example` con `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
4. `.gitignore` incluyendo `node_modules`, `dist`, `.env`, `.env.local`, `.firebase`.
5. `src/config/teamData.ts` con los 4 datos editables del equipo, textos e info oficial.
6. `README.md` en español con los pasos exactos para probar en local (`npm run dev`), compilar (`npm run build`) y publicar en Firebase Hosting + Firestore Rules (`firebase deploy`).

Verifica que no haya errores de TypeScript (`tsc --noEmit` / `npm run build` limpio), que la UI sea 100% responsiva en móvil y escritorio, y entrega el código completo organizado archivo por archivo.