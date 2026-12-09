# AgendaMe — Prototipo

Prototipo de la app **AgendaMe**: un sistema para que negocios pequeños de Mérida organicen sus citas y pedidos.
Está hecho con **Next.js + React + TypeScript** y se ve como una app de celular.

- En el **celular** ocupa toda la pantalla (y se puede agregar a la pantalla de inicio).
- En la **computadora** se muestra dentro de un marco de iPhone, para proyectarla.

**Usuario de prueba:** `ana@esteticaluna.mx` · contraseña `agendame`

---

## Qué se puede hacer

| Pantalla | Qué hace | Requisitos |
|---|---|---|
| Iniciar sesión | Valida el usuario de prueba | RF-01 |
| Citas | Agenda por día con la tira de la semana; estado vacío cuando no hay citas | RF-04 |
| Nueva cita | Buscar o agregar cliente, elegir servicio, día y un horario libre | RF-05, RF-06, RF-07 |
| Cita guardada | Resumen, confirmación enviada y recordatorio programado | RF-11, RF-12 |
| Detalle | Llamar, WhatsApp, historial, reprogramar, marcar inasistencia, cancelar | RF-10, RF-16 |
| Pedidos | Lista de pedidos y cambio de estado | RF-08 |
| Clientes | Directorio con próximas citas e inasistencias | RF-17 |
| Ajustes | Datos del negocio, enlace de reservas, notificaciones y opciones de la demo | RF-14, RF-15 |

Los horarios ocupados, los que ya pasaron y los días cerrados salen bloqueados, así que **no se pueden empalmar citas**.

> Es un prototipo: no hay servidor ni base de datos. Los datos se guardan en el navegador (localStorage),
> por eso las citas no se pierden al recargar, pero cada celular o computadora tiene sus propios datos.
> Las confirmaciones y recordatorios por WhatsApp se simulan en el historial; no se envían mensajes reales.

---

## Correrlo en tu computadora

Necesitas **Node.js 20 o más nuevo** (descárgalo de https://nodejs.org, versión LTS).

```bash
npm install
npm run dev
```

Abre http://localhost:3000 en el navegador.

### Abrirlo en tu celular sin subirlo a internet

1. La computadora y el celular deben estar en la **misma red Wi-Fi**.
2. Corre `npm run dev:celular`.
3. Busca la IP de tu computadora (en Windows: abre una terminal y escribe `ipconfig`, busca "Dirección IPv4", por ejemplo `192.168.1.20`).
4. En el celular abre `http://192.168.1.20:3000` (con tu IP).

Si no abre, puede que el firewall de Windows o la red de la escuela lo estén bloqueando. Para la presentación es mejor usar Vercel.

---

## Publicarlo en Vercel (para abrirlo desde cualquier celular)

### 1. Subir el código a GitHub

1. En https://github.com crea un repositorio nuevo (por ejemplo `agendame`). No marques "Add a README".
2. En una terminal, dentro de esta carpeta:

```bash
git init
git add .
git commit -m "Prototipo AgendaMe"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/agendame.git
git push -u origin main
```

(Cambia `TU-USUARIO` por tu usuario de GitHub. La carpeta `node_modules` no se sube; está en `.gitignore`.)

### 2. Enlazarlo con Vercel

1. Entra a https://vercel.com y elige **Continue with GitHub**.
2. Da clic en **Add New… → Project**.
3. En la lista de repositorios busca `agendame` y da clic en **Import**.
   Si no aparece, da clic en **Adjust GitHub App Permissions** y dale acceso a ese repositorio.
4. Vercel detecta solo que es **Next.js**. No cambies nada y da clic en **Deploy**.
5. Espera 1 o 2 minutos. Al terminar te da un link como `https://agendame-xxxx.vercel.app`.

Cada vez que hagas `git push` con cambios, Vercel vuelve a publicar la app sola.

Para cambiar el link a algo más corto: en el proyecto de Vercel ve a **Settings → Domains** y agrega,
por ejemplo, `agendame-equipo.vercel.app` (si está disponible).

### 3. Ponerla como app en el celular

- **iPhone (Safari):** abre el link → botón Compartir → **Agregar a pantalla de inicio**.
- **Android (Chrome):** abre el link → menú ⋮ → **Agregar a la pantalla principal** o **Instalar app**.

Se abre a pantalla completa, con su ícono, como una app normal.

---

## Antes de presentar

1. Abre la app en el celular e inicia sesión.
2. Ve a **Ajustes → Reiniciar demo** para que la agenda quede vacía (así se ve la pantalla "Aún no tienes citas").
3. Si quieres enseñar una agenda llena, usa **Ajustes → Cargar citas de ejemplo**.

---

## Estructura del proyecto

```
app/                     Pantallas (cada carpeta es una ruta)
  login/                 Iniciar sesión
  citas/                 Agenda del día
  citas/nueva/           Crear o reprogramar cita
  citas/[id]/            Detalle de una cita
  citas/[id]/guardada/   Confirmación después de guardar
  pedidos/ clientes/ ajustes/
  layout.tsx             Estructura general y marco del celular
  globals.css            Estilos (colores y medidas del mockup)
  manifest.ts            Para "Agregar a pantalla de inicio"
components/              Piezas reutilizables (barra de pestañas, tira de la semana, tarjeta de cita, íconos…)
lib/
  types.ts               Tipos de datos (Cita, Cliente, Servicio…)
  data.ts                Datos de ejemplo del negocio, servicios y horario
  store.tsx              Estado de la app y guardado en el navegador
  horarios.ts            Cálculo de horarios libres (evita empalmes)
  fechas.ts              Utilidades de fechas en español
public/                  Íconos de la app
```

Para cambiar el negocio, los servicios, el horario o el usuario de prueba, edita `lib/data.ts`.
