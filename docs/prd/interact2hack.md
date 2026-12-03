# PRD · App Interact2Hack 2027

> **Borrador actualizado con P1–P5.** Las decisiones D1–D5 se trazan a las respuestas registradas en `docs/cliente/respuestas.md`. Los detalles que el cliente no confirmó siguen marcados como supuestos o puntos abiertos; este documento no implica que la implementación esté terminada.

- **Versión:** 0.2 · 2 de diciembre de 2026
- **Equipo:** Mateo Crisanto
- **Fuente primaria de decisiones:** [respuestas del Avance 1](../cliente/respuestas.md)
- **Contexto del evento:** `recursos/Interact2Hack 2027 · Propuesta para auspiciantes.html`

## 1. Resumen

App móvil para asistentes y organizadores del Interact2Hack 2027. Reúne la información del evento, permite que personas con el enlace o QR accedan al registro, que el encargado o administrador registre grupos formados fuera de la app y que los participantes soliciten ayuda a mentores por una cita presencial o un chat integrado. Los organizadores también gestionan agenda, retos y anuncios desde una vista de administrador dentro de la app. El público publicado del evento incluye estudiantes de colegio, universitarios y profesionales; los campos, permisos y flujos detallados que el cliente no especificó siguen pendientes.

## 2. El evento

| Dato | Valor disponible | Fuente y estado |
| --- | --- | --- |
| Fechas | 19, 20 y 21 de febrero de 2027 | Propuesta oficial para auspiciantes; confirmado como dato publicado |
| Duración | Tres días; las horas de inicio y cierre no están indicadas | Propuesta oficial; duración publicada, horarios pendientes |
| Lugar | Campus Cumbayá, Universidad San Francisco de Quito | Propuesta oficial |
| Modalidad | Presencial | Propuesta oficial |
| Asistentes 2027 | Sin cifra confirmada en las fuentes disponibles | Punto abierto |
| Conectividad | Sin información sobre Wi-Fi, cobertura o uso sin conexión | Punto abierto, P1–P5 no lo cubren |
| Resultados anteriores | En abril de 2026 participaron 247 jóvenes durante 32 horas y se construyeron 55 soluciones | Propuesta oficial; cifras de la edición 2026, no extrapolar a 2027 |
| Retos 2027 | La propuesta menciona cinco retos; no incluye en estas fuentes su contenido final | Propuesta oficial; temas, reglas y publicación pendientes |

## 3. Usuarios y roles

La propuesta del evento menciona estudiantes de colegio, universitarios y profesionales como asistentes. P1–P5 confirman funciones para participantes, encargados de grupo, administradores y mentores, pero no definen autenticación, permisos detallados ni qué datos verá cada rol.

| Rol candidato | Uso propuesto | Qué está confirmado |
| --- | --- | --- |
| Participante | Acceder al registro mediante enlace o QR, consultar contenido y solicitar ayuda a mentores | El acceso al registro está abierto para quien tenga el enlace o QR (P2); el alcance de cuenta y lectura de cada sección queda por definir |
| Encargado del grupo | Registrar en la app un grupo que ya fue formado fuera de ella | El cliente confirmó este flujo (P3); sus permisos y si puede editar el registro quedan abiertos |
| Organizador / administrador | Usar una vista de administrador dentro de la app para cargar y editar agenda, retos y anuncios | La ubicación de esta vista y esos contenidos están confirmados (P1); autenticación y permisos detallados no |
| Mentor | Recibir solicitudes de cita presencial y preguntas o solicitudes de ayuda por chat | El cliente confirmó ambos canales dentro de la app (P4); horarios, disponibilidad y operación del chat quedan abiertos |
| Auspiciante | Aparecer en la sección de auspiciantes | La propuesta describe paquetes de auspicio; no se confirmó un canal de contacto con auspiciantes dentro de la app |

## 4. Secciones de la app

La siguiente tabla es una **propuesta de contenido para la demo**, no una descripción de decisiones ya aprobadas. “Responsable por confirmar” significa que las fuentes no indican quién editará ese dato.

| Sección | Qué haría en la propuesta | Información prevista | Quién actualiza |
| --- | --- | --- | --- |
| Splash con Nooby | Presentar la identidad del evento al abrir la app | Logo oficial y mascota Nooby sin modificar | Identidad fija; archivo original de Nooby no está en los recursos localizados |
| Registro | Permitir iniciar el registro desde el enlace o QR del evento y registrar grupos ya formados | Datos del grupo e integrantes; campos y validaciones por confirmar | El encargado del grupo o un administrador registra el grupo (P3); responsable del acceso general por confirmar (P2) |
| Agenda | Permitir consultar la programación | Actividad, hora y lugar, cuando la organización entregue esos datos | Administradores desde la vista dentro de la app (P1) |
| Retos | Presentar retos y sus condiciones | Nombre, descripción, reglas y fechas confirmadas por la organización | Administradores desde la vista dentro de la app (P1) |
| Mapa | Mostrar cinco puntos seleccionables del campus como orientación esquemática | Entrada principal, Hall principal, Teatro Casa Blanca, Salón Azul y Edificio Hayek. El mapa actual es no a escala y no representa posiciones verificadas | Equipo para esta demo; ubicación exacta pendiente de validar con la USFQ |
| Auspiciantes y mentores | Mostrar aliados; permitir solicitar una cita presencial en un horario publicado o iniciar un chat integrado con un mentor | Perfil público, especialidad y disponibilidad; la demo solicita el identificador de grupo para asociar la cita y la conversación | Administradores publican perfiles; cada mentor gestiona sus horarios, confirma/rechaza citas y responde chats en la demo. La operación queda por confirmar con el cliente (P4) |
| Anuncios | Presentar avisos del evento | Texto y datos editoriales que defina la organización | Administradores desde la vista dentro de la app (P1) |
| Perfil | Permitir que el grupo consulte la información básica de su registro | ID grupal, nombre del grupo, persona encargada e integrantes registrados; sin credencial individual | Se consultan los datos registrados por el encargado o administrador (P3, P5); edición posterior por confirmar |

## 5. Reglas de negocio (decisiones del cliente)

1. **D1 — Administración en la app (P1).** La app debe incluir una vista de administrador desde la que se pueda cargar y editar agenda, retos y anuncios.
2. **D2 — Acceso al registro (P2).** El registro debe estar abierto a las personas que accedan mediante el enlace o QR del evento; no requiere una lista previa de inscritos según la respuesta recibida.
3. **D3 — Registro de grupos existentes (P3).** Los grupos se forman fuera de la app y se registran dentro de ella por su encargado o un administrador; la app no crea los equipos.
4. **D4 — Solicitud de ayuda a mentores (P4).** Un participante debe poder solicitar ayuda mediante una cita presencial o un chat integrado en la app.
5. **D5 — Identificación por grupo (P5).** La app debe manejar un identificador por grupo y mostrar información básica de sus integrantes; no debe asignar un identificador personal a cada participante.

Estas reglas expresan únicamente lo confirmado en P1–P5. No definen detalles técnicos, campos, permisos ni procesos que no aparecen en las respuestas.

## 6. Alcance del MVP

Las ocho secciones forman el perímetro solicitado para la demo del curso. D1–D5 determinan las funciones confirmadas que deben reflejarse en el producto. El cliente no priorizó explícitamente qué debe estar listo primero para el día del evento.

| Categoría | Alcance / prioridad disponible | Validación necesaria |
| --- | --- | --- |
| Funcionalidad confirmada | Vista de administrador para agenda, retos y anuncios; acceso al registro por enlace o QR; registro de grupos preformados; identificador por grupo; solicitud de ayuda a mentores por cita presencial o chat | Precisar campos, permisos, disponibilidad y operación de cada flujo |
| Imprescindible para el día del evento | La prioridad relativa no fue indicada; las funciones D1–D5 son las únicas necesidades funcionales confirmadas en P1–P5 | Consultar al cliente qué debe estar disponible primero y qué tolera una alternativa manual |
| Puede esperar | No hay funcionalidades priorizadas para después | Acordar orden de entrega con el cliente |
| Fuera de alcance confirmado | Crear o formar equipos dentro de la app y asignar un identificador personal a cada participante | No incluir estos flujos salvo que el cliente cambie su decisión (P3, P5) |

## 7. Requisitos no funcionales

- **Plataformas:** pendiente de confirmación del cliente. La demo se ejecutará con Expo Go para revisión del curso; eso no confirma por sí solo las plataformas finales.
- **Idioma:** español para esta demo; idioma final pendiente de confirmación.
- **Accesibilidad:** propuesta de diseño: contraste mínimo 4,5:1 para texto normal, objetivos táctiles de al menos 44 × 44 puntos y estados anunciados con texto además de color. Estos criterios se aplican al prototipo y no se atribuyen al cliente.
- **Funcionamiento sin conexión:** no confirmado. La demo no promete disponibilidad offline ni sincronización en segundo plano.
- **Privacidad:** con Firebase configurado, la demo guarda el registro del grupo y los mensajes y solicitudes asociados a su ID grupal. El ID permite ver el perfil y debe tratarse como credencial compartida solo entre integrantes. D4 no solicita nombres ni datos de contacto adicionales; D5 muestra los nombres ya incluidos en el registro. Antes de usar datos reales se deben definir finalidad, acceso, retención y eliminación; no se ha configurado borrado automático.
- **D4 en la demo:** se requiere el identificador de grupo para solicitar una cita o usar el chat; no se solicitan nombres ni datos de contacto adicionales. El ID permite acceder a las conversaciones y debe compartirse solo con integrantes del grupo. La aprobación de este uso, la retención del chat y el tratamiento de solicitudes deben confirmarse con el cliente.
- **Restricción técnica del curso:** la demo se construye con React Native, Expo y Firebase. Es una restricción de implementación del curso, no una decisión del cliente.

## 8. Métricas de éxito

No hay metas ni métricas cuantitativas confirmadas. Para una prueba con el cliente, se propone observar si un administrador puede publicar o editar contenido, si un encargado completa el registro de un grupo, si una persona encuentra el identificador de su grupo y si un participante inicia una solicitud de cita o chat con un mentor. También se puede medir si los asistentes encuentran la siguiente actividad y un anuncio. El equipo debe acordar participantes, umbrales y tratamiento de datos antes de presentarlas como métricas de éxito del producto.

## 9. Supuestos y puntos abiertos

### Supuestos de trabajo del equipo

- **S1.** Las ocho secciones indicadas en la consigna se mostrarán en la demo aunque su contenido esté incompleto.
- **S2.** El contenido de demostración es ficticio y se marcará como tal; no representa horarios, lugares, retos, personas ni anuncios oficiales.
- **S3.** El documento de Firebase `events/i2h2027` se usa como contrato provisional de lectura para cargar contenido de la demo. El cliente no ha aprobado este esquema ni las reglas de acceso.
- **S4.** Para la demo se aprobó que el mentor publique horarios y el participante elija uno; la solicitud queda pendiente hasta que el mentor la confirme o rechace. El ID grupal da acceso a citas y chats; cada mentor inicia sesión con una cuenta vinculada por la organización. Esta operación implementa D4, pero no es una decisión confirmada por el cliente.
- **S5.** El perfil de la demo muestra los campos ya recogidos al registrar el grupo (nombre del grupo, encargado e integrantes). El ID grupal autoriza la consulta; no se generan credenciales individuales. La política de acceso debe confirmarse antes de usar nombres reales.

### Puntos abiertos

| ID | Pregunta pendiente | A quién consultar | Referencia |
| --- | --- | --- | --- |
| A1 | ¿Cómo se autentica a un administrador y qué permisos tendrá cada rol? | Cliente / organización | P1 confirma la vista, no la autenticación ni la matriz de permisos |
| A2 | ¿Qué datos y validaciones exige el registro accesible por enlace o QR? | Cliente / organización | P2 confirma el acceso abierto, no los campos |
| A3 | ¿Qué datos componen el registro del grupo y quién puede corregirlo? ¿Cómo se genera y presenta su identificador? | Cliente / organización | P3 y P5 |
| A4 | ¿Aprueba el cliente que los mentores publiquen horarios y confirmen o rechacen solicitudes? ¿Cómo funcionan cancelaciones y duración de cada cita? | Cliente / mentores | Demo implementa esta propuesta, pendiente de validación (P4) |
| A5 | ¿Qué reglas de privacidad y retención aplican al chat, y qué tiempos de respuesta se esperan? | Cliente / responsable de datos | Demo usa cuentas individuales de mentor y acceso por ID grupal; política y tiempos pendientes (P4) |
| A6 | ¿Los participantes pueden contactar también a auspiciantes desde la app? | Cliente / organización | No confirmado en P4 |
| A7 | ¿Qué información básica de integrantes se recopila y quién puede verla? | Cliente / responsable de datos | P5 |
| A8 | ¿Cuál es la cantidad prevista de asistentes, el horario exacto y el estado de conectividad? | Organización | Propuesta del evento no lo especifica |
| A9 | ¿Qué plano y coordenadas oficiales corresponden a los cinco puntos esquemáticos y cuál es el archivo original de Nooby? | Organización / cliente | Se implementó el alcance de mapa solicitado; ubicaciones y rutas exactas siguen sin verificarse |
| A10 | ¿Qué funciones son prioritarias para el día del evento y con qué métricas se medirá el éxito? | Cliente / organización | Sin respuesta disponible |
| A11 | ¿Qué plataformas, idioma final y política de privacidad se requieren? | Cliente / responsable de datos | Sin respuesta disponible |
