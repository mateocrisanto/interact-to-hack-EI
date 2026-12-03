# Interact2Hack · Avance 2 + demo

## Equipo

- Mateo Crisanto

## Contenido

- [`docs/cliente/respuestas.md`](docs/cliente/respuestas.md): preguntas y respuestas P1–P5 del Avance 1.
- [`docs/prd/interact2hack.md`](docs/prd/interact2hack.md): PRD actualizado con las decisiones D1–D5 y sus puntos abiertos.
- [`docs/diseno/BRIEF.md`](docs/diseno/BRIEF.md), [`docs/diseno/referencias/`](docs/diseno/referencias/) y [`docs/diseno/brand-board.html`](docs/diseno/brand-board.html): propuesta visual y referencias del evento 2026.
- [`DESIGN.md`](DESIGN.md): instrucciones visuales para el agente.
- [`demo-app/`](demo-app/): demo Expo con lectura opcional de contenido público desde Firestore.

## Abrir el brand board

Abre `docs/diseno/brand-board.html` directamente en un navegador moderno. El logo, las fuentes y las tres referencias están junto al HTML en `docs/diseno/marca/` y `docs/diseno/referencias/`.

## Ejecutar la demo en Expo Go

1. Instala dependencias dentro de `demo-app/`:

   ```powershell
   cd demo-app
   npm install
   ```

2. Copia `.env.example` como `.env.local` y completa la configuración **web/client** de Firebase de tu proyecto. No uses una clave de cuenta de servicio:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   Sin `.env.local`, la app abre en modo demo con contenido ficticio claramente marcado. Con Firebase configurado, la demo lee el documento `events/i2h2027` de Firestore. Consulta `demo-app/README.md` para el esquema provisional.

3. Inicia Expo:

   ```powershell
   npx expo start
   ```

   Escanea el QR con Expo Go en un dispositivo conectado a la misma red. El perfil y el registro son solo de demostración; no persisten datos personales.

   La demo actual todavía no implementa los flujos confirmados D1–D5: administración de contenidos, registro de grupos, identificador grupal ni solicitudes a mentores. Es un prototipo de navegación y lectura de contenido; no debe presentarse como una implementación funcional de esas decisiones.

## Uso de IA y estado de revisión

Se usó IA para ordenar las respuestas del cliente, redactar el PRD, proponer el brand board y `DESIGN.md`, y construir la demo. Las decisiones D1–D5 se trazan a las respuestas registradas; los detalles no confirmados siguen marcados como abiertos. Los valores visuales son una propuesta del equipo y deben revisarse y aprobarse.

El logo se copió sin modificar desde los recursos. No se encontró el archivo original de Nooby; no se creó un sustituto. La propuesta del evento 2027 sí confirma fechas, campus y modalidad, pero no aforo, agenda, conectividad ni datos de los retos.

## Repositorio y entrega

Este workspace contiene un repositorio Git local con commits separados para la fuente disponible, el PRD y el sistema de diseño. Aún no tiene remoto de GitHub: añade el remoto del equipo y publícalo desde una cuenta con permisos. Si queda privado, agrega al docente como colaborador.
