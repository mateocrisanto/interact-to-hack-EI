# Demo Expo · Interact2Hack

## Ejecutar

Desde esta carpeta:

```powershell
npm install
Copy-Item .env.example .env.local
npx expo start
```

`.env.local` es configuración local de la app web de Firebase. No uses ni compartas una clave de cuenta de servicio. Si no completas las variables, la app funciona en modo de muestra y avisa que el contenido no es oficial.

Activa los proveedores **Email/Password** y **Anonymous** en Firebase Authentication. Participantes crean su cuenta o inician sesión con correo y contraseña. Crea la cuenta del administrador en Authentication y, desde Firestore Console, crea un documento vacío `admins/{uid}` con su UID como ID. Para cada mentor crea también una cuenta Email/Password y `mentorAccounts/{uid}` con el campo `mentorId` igual al ID de ese mentor dentro de `events/i2h2027.mentors`. La app solo puede leer el propio documento de rol; los roles no se pueden crear desde el cliente.

Revisa y publica `firestore.rules` en Firebase Console antes de probar escrituras. Las reglas permiten lectura pública del contenido y de horarios disponibles, administración de contenido por cuentas administradoras, y acceso de cada mentor solo a su bandeja. El registro requiere una cuenta de participante; el encargado crea el grupo en estado `pending` y su cuenta queda vinculada automáticamente. Otros integrantes pueden iniciar sesión y vincularse con el ID del grupo. Solo administración puede listar grupos y cambiar su estado; conversaciones y citas son visibles para el grupo vinculado y el mentor correspondiente. Anonymous se mantiene para los flujos de mentoría que no requieren cuenta individual.

La pantalla Registro contiene únicamente el formulario de grupos; no genera ni muestra QR. El QR de Expo Go es solo para abrir la app durante el desarrollo.

## Esquema de Firestore

La app escucha `events/i2h2027`. El documento debe tener estos seis campos, todos arreglos (pueden estar vacíos):

```json
{
  "agenda": [
    { "id": "a1", "title": "Actividad", "time": "10:30", "place": "Lugar" , "state": "upcoming" }
  ],
  "challenges": [
    { "id": "r1", "title": "Reto", "category": "Categoría", "summary": "Descripción" }
  ],
  "places": [
    { "id": "p1", "name": "Espacio", "detail": "Indicaciones" }
  ],
  "sponsors": [
    { "id": "s1", "name": "Auspiciantes", "tier": "aliado", "detail": "Descripción" }
  ],
  "mentors": [
    { "id": "m1", "name": "Mentoría", "specialty": "Especialidad", "availability": "Horario por confirmar" }
  ],
  "announcements": [
    { "id": "n1", "title": "Aviso", "body": "Mensaje", "publishedAt": "2027-02-19T10:00:00-05:00", "urgent": false }
  ]
}
```

El esquema es una decisión de implementación, no una regla del cliente. Los administradores pueden crear o editar agenda, retos y anuncios desde la app. El panel muestra un resumen de conteos y organiza la edición en pestañas por sección. El registro guarda nombre del grupo, encargado, integrantes, UID propietario, fecha de creación y estado de revisión; cada grupo genera un documento cuyo ID es el identificador grupal. La bandeja administrativa permite verificar o rechazar solicitudes. El rechazo conserva estado y metadatos mínimos, elimina los nombres del documento y permite al encargado ver el resultado en su perfil (notificación dentro de la app; no se envía correo ni push).

D4 agrega estas colecciones:

- `mentorAccounts/{uid}`: vínculo protegido entre una cuenta de Authentication y `mentorId`.
- `mentorSlots/{slotId}`: horarios publicados por mentor, con estado `available`, `pending` o `confirmed`.
- `appointments/{slotId}`: solicitud asociada al grupo y a un único horario. El mentor confirma o rechaza; rechazar libera el horario.
- `groupAccess/{uid}`: vínculo de una cuenta autenticada con el ID de grupo autorizado.
- `conversations/{groupId--mentorId}/messages/{messageId}`: chat en tiempo real entre un grupo y un mentor.

El identificador grupal actúa como credencial para vincular integrantes al perfil y acceder a sus conversaciones y citas; compártelo solo con el grupo. El perfil muestra el estado de revisión en tiempo real; los datos personales solo aparecen mientras la solicitud está pendiente o verificada. Las cuentas de participantes se autentican por correo y contraseña. D4 conserva el acceso anónimo para el flujo previo de mentoría, pero nunca cierra una cuenta de participante para cambiar de grupo. D4 no solicita nombres ni datos de contacto adicionales. Los mensajes no tienen borrado automático; acuerda la retención antes de cargar conversaciones reales.

No se deben usar nombres reales hasta que la organización confirme finalidad, acceso, retención y eliminación de los datos. El formulario solicita confirmación de autorización para registrar los nombres. Las reglas limitan cada registro a 1–8 integrantes y no permiten lectura pública ni consultas de listado.

El mapa usa Google Maps con tema oscuro y presenta cinco sedes del evento: Teatro Casa Blanca, NESTLab Hayek, Edificio Maxwell, Teatro Calderón y Hall principal Edificio Espejo. Los puntos personalizados de retos aparecen en el mismo mapa. Permite filtrar por categoría, consultar horarios y ocupación, y abrir rutas externas. Administración puede agregar, editar y eliminar puntos personalizados desde la pestaña Mapa; el usuario público solo puede leerlos.

La colección `mapPoints/{pointId}` guarda nombre, etiqueta corta, tipo (`venue` o `challenge`), categoría, coordenadas, descripción, color y fechas. Solo cuentas con rol administrador pueden escribirla. El archivo de ejemplo `reto-ejemplo-i2h-2027` demuestra la coexistencia de sedes y retos; sustituye o elimina ese dato cuando la organización confirme los puntos oficiales.

La bandeja Grupos muestra las solicitudes en tiempo real. El repositorio incluye `grupo-ejemplo-i2h-2027` en estado `pending` para validar la revisión; no debe usarse como registro real. El registro de participantes crea grupos nuevos en `pending` y vincula automáticamente el UID propietario.

## Estado de producto

La demo cubre D1–D5: administración, autenticación de participantes, registro y revisión de grupos, solicitudes de cita/chat y perfil grupal. D4 requiere Firebase, cuentas de mentor y horarios publicados; D5 requiere un ID existente en Firestore. El modo demo no persiste ni permite recuperar perfiles, mensajes o citas. El contenido de muestra no es información oficial del evento.

Quedan pendientes la aprobación del flujo de citas, las políticas de privacidad y retención del chat, el plano oficial y ubicaciones exactas, el contenido oficial del evento y el asset original de Nooby.
