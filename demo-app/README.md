# Demo Expo · Interact2Hack

## Ejecutar

Desde esta carpeta:

```powershell
npm install
Copy-Item .env.example .env.local
npx expo start
```

`.env.local` es configuración local de la app web de Firebase. No uses ni compartas una clave de cuenta de servicio. Si no completas las variables, la app funciona en modo de muestra y avisa que el contenido no es oficial.

Activa los proveedores **Email/Password** y **Anonymous** en Firebase Authentication. Crea la cuenta del administrador en Authentication y, desde Firestore Console, crea un documento vacío `admins/{uid}` con su UID como ID. Para cada mentor crea también una cuenta Email/Password y `mentorAccounts/{uid}` con el campo `mentorId` igual al ID de ese mentor dentro de `events/i2h2027.mentors`. La app solo puede leer el propio documento de rol; los roles no se pueden crear desde el cliente.

Revisa y publica `firestore.rules` en Firebase Console antes de probar escrituras. Las reglas permiten lectura pública del contenido y de horarios disponibles, administración de contenido por cuentas administradoras, y acceso de cada mentor solo a su bandeja. El participante debe autenticarse anónimamente y asociar la sesión con un identificador de grupo existente. No permiten listar grupos; conversaciones y citas solo son visibles para el grupo asociado y el mentor correspondiente.

La pantalla Registro muestra un QR que apunta a `EXPO_PUBLIC_REGISTRATION_URL`, si se define. Sin esa variable usa el enlace del entorno actual. Si se escaneará desde otro dispositivo, configura una URL accesible desde ese dispositivo (IP de la red local durante desarrollo o URL pública desplegada) que abra `/registro`, y reinicia Expo.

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

El esquema es una decisión de implementación, no una regla del cliente. Los administradores pueden crear o editar agenda, retos y anuncios desde la app. El panel muestra un resumen de conteos y organiza la edición en pestañas por sección. El registro guarda nombre del grupo, encargado, integrantes, UID propietario y fecha de creación; cada grupo genera un documento cuyo ID es el identificador grupal.

D4 agrega estas colecciones:

- `mentorAccounts/{uid}`: vínculo protegido entre una cuenta de Authentication y `mentorId`.
- `mentorSlots/{slotId}`: horarios publicados por mentor, con estado `available`, `pending` o `confirmed`.
- `appointments/{slotId}`: solicitud asociada al grupo y a un único horario. El mentor confirma o rechaza; rechazar libera el horario.
- `groupAccess/{uid}`: acceso anónimo de la sesión a un ID de grupo.
- `conversations/{groupId--mentorId}/messages/{messageId}`: chat en tiempo real entre un grupo y un mentor.

El identificador grupal actúa como credencial para consultar el perfil del grupo y acceder a sus conversaciones y citas; compártelo solo con sus integrantes. El perfil muestra el ID, nombre del grupo, encargado e integrantes registrados; no genera códigos o credenciales individuales. Las sesiones anónimas en la app nativa son temporales; al abrir la app de nuevo, el integrante vuelve a ingresar el ID grupal. D4 no solicita nombres ni datos de contacto adicionales. Los mensajes no tienen borrado automático; acuerda la retención antes de cargar conversaciones reales.

No se deben usar nombres reales hasta que la organización confirme finalidad, acceso, retención y eliminación de los datos. El formulario solicita confirmación de autorización para registrar los nombres. Las reglas limitan cada registro a 1–8 integrantes y no permiten lectura pública ni consultas de listado.

El mapa incluye únicamente la entrada principal, el Hall principal, el Teatro Casa Blanca, el Salón Azul y el Edificio Hayek. Es un esquema interactivo no a escala: las posiciones son ilustrativas y requieren validación con un plano oficial antes de usarlo para navegación.

## Estado de producto

La demo cubre D1–D5: administración, registro de grupos, solicitudes de cita/chat y perfil del grupo. D4 requiere Firebase, cuentas de mentor y horarios publicados; D5 requiere un ID existente en Firestore. El modo demo no persiste ni permite recuperar perfiles, mensajes o citas. El contenido de muestra no es información oficial del evento.

Quedan pendientes la aprobación del flujo de citas, las políticas de privacidad y retención del chat, el plano oficial y ubicaciones exactas, el contenido oficial del evento y el asset original de Nooby.
