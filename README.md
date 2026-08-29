# Rutinas de Gimnasio

Aplicación web **100 % local y sin servidor** para planificar el entrenamiento semanal,
organizar la biblioteca de ejercicios y registrar el progreso con cargas y repeticiones.
Se abre directamente con el navegador (doble clic en `index.html`) y guarda los datos
en el almacenamiento del propio navegador (IndexedDB): no se sube nada a internet.

---

## Rutinas por defecto

Al primer arranque se cargan **3 rutinas en 3 días distintos** (lunes, miércoles y viernes):

| Día | Rutina | Ejercicios |
|-----|--------|-----------|
| Lunes | **Pecho y Bíceps** | Press de banca inclinado con barra · Curl de bíceps sentado en banco · Aperturas en máquina (peck deck) · Curl de bíceps en banco con barra Z · Curl en polea (barra recta) · Press de pecho en máquina |
| Miércoles | **Dorsal y Tríceps** | Fondos en paralelas (tríceps) · Jalón al pecho en polea · Extensión de tríceps por encima de la cabeza · Remo en máquina sentado · Extensión de tríceps en polea (cuerda) · Pull-over en polea |
| Viernes | **Piernas** | Prensa de piernas 45° · Curl femoral tumbado en máquina · Elevación de gemelos en multipower con déficit · Apertura de abductores en máquina · Extensión de cuádriceps en máquina · Sentadilla búlgara · Cierre de abductores en máquina |

Cada ficha de sesión muestra su **calentamiento recomendado**:
2 series con poco peso del primer ejercicio (10-15 rep), descanso 1-2 min entre series
(2 min en el tercer ejercicio de cada músculo) y beber un sorbo de agua tras cada serie
(obligatorio cada 2-3 series). El día de piernas usa 15 min de movilidad y estiramientos.

Los ejercicios marcados con **3.** (tercero de cada músculo) admiten llegar al fallo:
mínimo 8 repeticiones y, si en la repetición 10 aún no "pica", continuar hasta la 15.

---

## Funcionalidades

- **Semana**: calendario de lunes a domingo, chips de volumen por grupo muscular con
  objetivo según nivel (principiante / intermedio / avanzado), navegación entre semanas.
- **Biblioteca**: 60+ ejercicios clasificados por grupo muscular, equipamiento, dificultad
  y tipo; buscador, favoritos, crear y editar ejercicios personalizados.
- **Editor de sesión**: añadir/quitar/reordenar ejercicios, definir series (repeticiones,
  peso, RIR) y descanso por ejercicio, peso objetivo sugerido desde el histórico.
- **Modo Gimnasio**: pantalla a pantalla completa con temporizador de descanso y checklist
  de series; al terminar guarda la sesión en el histórico.
- **Progreso**: historial de entrenamientos con el mejor peso (PR), estimación de 1RM
  (fórmula de Epley) y la siguiente carga sugerida (+2,5 % redondeado a 0,5).
- **Volumen por nivel**: el objetivo semanal de series por músculo se recalcula al cambiar
  el nivel del deportista.
- **Datos**: exportar / importar JSON, restablecer ejemplo, auditoría de integridad.
- **Impresión**: imprimir la semana completa o la ficha de un día.
- **Tema**: diseño móvil-first con pestañas en la parte inferior, pensado para usarlo
  desde el teléfono en el gimnasio.

---

## Cómo usarla

1. Abre `index.html` en cualquier navegador moderno (Chrome, Edge, Firefox, Safari).
   No hace falta instalar nada ni tener conexión.
2. En **Semana** verás las 3 rutinas por defecto. Pulsa el botón de reproducir ▶ en una
   tarjeta para entrenar en Modo Gimnasio.
3. En **Ejercicios** puedes filtrar, añadir ejercicios a una sesión o crear los tuyos.
4. En **Progreso** consulta el histórico y los PRs.
5. En **Ajustes** configura nombre, nivel y unidad, exporta una copia de seguridad en JSON
   o imprime tu plan.

> Consejo: exporta un JSON de vez en cuando y guárdalo en otro sitio; si limpias el
> historial del navegador se pierden los datos locales.

---

## Estructura del proyecto

```
rutinas-de-gimnasio/
├── index.html            Entrada de la aplicación (sin build, sin dependencias)
├── css/
│   └── styles.css        Estilos móvil-first + hoja de impresión (@media print)
├── js/
│   ├── app.js            Orquestador: navegación, acciones, persistencia, impresión
│   ├── test-ui.js        Suite de pruebas desde el navegador (test/test.html)
│   ├── core/
│   │   ├── normalize.js  Sanitización defensiva de entradas (número, texto, ids)
│   │   ├── model.js      Dominio: músculos, tipos, niveles, volumen, progresión
│   │   ├── seed.js       Biblioteca de ejercicios + plantillas y semana por defecto
│   │   ├── store.js      Persistencia IndexedDB + import/export JSON validado
│   │   └── audit.js      Auditoría de integridad de los datos
│   └── ui/
│       ├── common.js     Helpers de UI: iconos, diálogos, snackbar, descarga
│       ├── calendar.js   Vista Semana
│       ├── library.js    Vista Biblioteca + formulario de ejercicio
│       ├── session.js    Ficha/editor de sesión
│       ├── gym.js        Modo Gimnasio (temporizador + checklist)
│       ├── history.js    Vista Progreso (histórico + PRs)
│       └── config.js     Vista Ajustes
└── test/
    ├── run.js            Pruebas headless en Node (37 checks) — `node test/run.js`
    ├── test.html         Suite desde el navegador (abrir con servidor local)
    ├── browser.js        Validación E2E en Chrome real vía CDP (26 checks)
    └── serve.js          Servidor estático mínimo para las pruebas
```

---

## Progresión de cargas

- **Estimación de 1RM** (fórmula de Epley): `1RM ≈ peso × (1 + repeticiones / 30)`.
- **Siguiente carga sugerida**: mejor peso registrado × 1,025, redondeado a 0,5 kg.
- **Niveles**: principiante (0,75× series y +2 RIR), intermedio (1× y 1 RIR),
  avanzado (1,2× y 1 RIR). El rango objetivo de series semanales por músculo se ajusta
  con el nivel.

---

## Pruebas

```bash
# Pruebas headless (no requiere navegador)
node test/run.js

# Validación E2E en Chrome real (requiere Chrome y levantar un servidor local)
node test/serve.js 8124
node test/browser.js http://127.0.0.1:8124/index.html
```

Además, `test/test.html` incluye una suite interactiva para el navegador
(botones "Ejecutar tests", "Tester destructivo" y "Auditoría").

---

## Limitaciones conocidas

- Los datos viven en IndexedDB del navegador; borrar el historial/navegación los elimina.
  Usa "Exportar JSON" como copia de seguridad.
- El modo Gimnasio usa el temporizador del navegador; si la pantalla se apaga puede
  pausarse (mantén la pantalla activa o el equipo con batería).
- El volumen semanal es una guía orientativa; el editor no bloquea sobrepasar el objetivo.
