# 📋 Decisiones Técnicas

Documento que registra las decisiones arquitectónicas y tecnológicas de HugzUp.

## 1. Stack Tecnológico

**Estado**: 🟢 En marcha (pendiente de confirmar con Guillem)

| Parte | Elección | Por qué |
|---|---|---|
| App móvil | **React Native con Expo** (SDK 58, Expo Router) | Una sola base de código para iPhone y Android; se prueba al momento con Expo Go |
| Servidor y base de datos | **Supabase** (PostgreSQL) | Incluye cuentas, base de datos, tiempo real y almacenamiento sin mantener un servidor propio. El documento de ideas ya lo proponía junto a Firebase |
| Compilación y publicación | **EAS** (servicio de Expo) | Crea las versiones para las tiendas sin necesidad de un Mac |

Se descarta de momento el backend propio en Python (`backend/`): Supabase cubre lo necesario para el MVP. Si más adelante hace falta lógica de servidor (por ejemplo, el emparejamiento o los avisos al ángel), se hará con funciones de Supabase.

Guía de configuración: [SUPABASE.md](SUPABASE.md).

---

## 2. Modelo de Datos Inicial

**Estado**: 🟢 Primera versión en [`supabase/migrations/20261130000000_esquema_inicial.sql`](../supabase/migrations/20261130000000_esquema_inicial.sql)

Tablas: `perfiles`, `puntos`, `golden_hours`, `solicitudes`, `encuentros`, `encuentro_miembros`, `valoraciones`, `avales`, `angeles`, `denuncias`.

Principio: **no guardar lo que no necesitamos**. No hay tablas para chats, recibos, Mis abrazos ni el PIN de alarma, porque viven solo en el móvil. Tampoco se guarda ninguna ubicación: solo los Puntos HugzUp fijos.

---

## 3. Autenticación

**Estado**: 🟢 Decidido

- **Email con código de un solo uso** (sin contraseñas), con Supabase Auth.
- Más adelante se puede añadir inicio de sesión con Apple y Google.
- Al registrarse: nombre, fecha de nacimiento (**solo mayores de 18**, comprobado también en la base de datos), género opcional y aceptación de términos.
- La verificación con selfie (Veriff u Onfido) llegará después y solo será obligatoria para quedar con desconocidos.

---

## 4. Privacidad y Seguridad

**Estado**: 🟢 Primeras reglas aplicadas

- **Ubicación:** nunca se pide ni se guarda. La app solo trabaja con Puntos HugzUp fijos.
- **Perfiles:** cada persona ve su perfil y el de quienes comparten encuentro con ella.
- **Reglas de la base de datos (RLS)** en todas las tablas: cada persona solo lee y escribe lo suyo. Los puntos, Hugz y la verificación solo se pueden cambiar desde el servidor.
- **Mensajes:** viven en el móvil y se borran a las 24 h. Solo se envía una copia al denunciar.
- **RGPD:** el proyecto de Supabase debe estar en una región europea.
- Pendiente: revisión legal de términos, privacidad, seguro y voluntariado.

---

## Historial de Cambios

| Fecha | Decisión | Responsable |
|-------|----------|------------|
| 2026-11-09 | Proyecto iniciado | avocadohel, Guillem |
| 2026-11-23 | App móvil con Expo y prototipo navegable | avocadohel |
| 2026-11-30 | Supabase como servidor, acceso por código de email y esquema inicial | avocadohel |
