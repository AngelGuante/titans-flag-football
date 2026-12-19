# Titans Flag Football — Sitio Oficial y Tesorería

Aplicación web minimalista (React 18 + TypeScript + Tailwind CSS + Firebase Auth/Firestore/Hosting) para **Titans Flag Football** (Santo Domingo, República Dominicana).

---

## 1. Requisitos previos

- **Node.js** 18+ y **npm**
- **Firebase CLI** (`npm install -g firebase-tools`)
- Proyecto de Firebase configurado: **`titans-flag-football`** (con **Authentication -> Google** habilitado y **Cloud Firestore** creado).

---

## 2. Configuración local

1. Instala las dependencias:

```bash
npm install
```

2. Crea tu archivo `.env` a partir de `.env.example` y coloca las credenciales Web de tu proyecto `titans-flag-football`:

```bash
cp .env.example .env
```

Variables requeridas en `.env`:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

3. Inicia el servidor de desarrollo:

```bash
npm run dev
```

La web pública estará disponible en `http://localhost:5173/` (también puedes probar los temas directamente con `?tema=claro` o `?tema=oscuro`) y el módulo de tesorería en `http://localhost:5173/tesoreria`.

---

## 3. Pruebas y compilación

Ejecutar las pruebas unitarias de la lógica de tesorería:

```bash
npm test
```

Verificar tipos de TypeScript y generar el paquete de producción (`dist/`):

```bash
npm run typecheck
npm run build
```

---

## 4. Despliegue en Firebase Hosting + Firestore Rules

1. Inicia sesión en Firebase CLI:

```bash
firebase login
```

2. Verifica que el proyecto activo sea `titans-flag-football` (configurado en `.firebaserc`):

```bash
firebase use
```

3. Compila la aplicación y despliega Hosting + Reglas de Firestore:

## Deploy & Updates (GitHub + Firebase)

### 1. Publish changes to Firebase Hosting (after every code/image update)
Run these two commands from the project root:

```bash
# 1. Build the updated production files into dist/
npm run build

# 2. Deploy the web app (and Firestore rules) to Firebase
npx firebase-tools deploy --project titans-flag-football


> **Primer ingreso del Administrador Maestro (`miki.inf.93@gmail.com`):**
> Al entrar por primera vez a `/tesoreria` con Google, verás el botón **"Inicializar datos base"** para crear automáticamente `settings/treasury` (`RD$ 2,000`) y el saldo inicial (`RD$ 6,000` al `2026-11-30`).

---

## 5. Editar datos públicos del equipo

Las estadísticas públicas (`Año de fundación`, `Atletas activos`, `Seguidores en redes`, `Torneos por temporada`), textos, niveles de patrocinio y datos de contacto se administran desde:

- `src/config/teamData.ts`
