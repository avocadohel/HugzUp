# 🔄 Flujo de Trabajo Colaborativo

Guía para trabajar juntas en HugzUp de forma organizada.

## Comunicación

- **Issues**: Para tareas, bugs y decisiones importantes
- **Pull Requests**: Para revisar código antes de mergear
- **Discussiones** (opcional): Para ideas y preguntas

## Ramas

| Rama | Para qué sirve | Quién la cambia |
|---|---|---|
| `main` | Versión estable: la que se publica en App Store y Google Play | Solo PR desde `develop` (o un `hotfix/`) |
| `develop` | Lo último que funciona: la que probamos en el día a día | PR desde las ramas de trabajo |
| `feature/…`, `bugfix/…`, `docs/…` | Una tarea concreta. Se borra al terminar | Quien hace la tarea |
| `hotfix/…` | Arreglo urgente de la app publicada. Sale de `main` y vuelve a `main` y a `develop` | Quien lo arregla |

**No hay ramas separadas para Android e iOS.** Con Expo, el mismo código sirve para los dos. Las diferencias se resuelven dentro del código (`Platform.OS` o archivos `.ios.tsx` / `.android.tsx`). Antes de juntar un PR, pruébalo en los dos si es posible.

## Proceso de desarrollo

### 1️⃣ Crear una rama

Antes de empezar cualquier trabajo, crea una rama desde `develop`:

```bash
git checkout develop
git pull origin develop
git checkout -b feature/nombre-descriptivo
```

**Formato de ramas:**
- `feature/login-google` - Nueva funcionalidad
- `bugfix/error-notificaciones` - Corrección de bug
- `docs/actualizar-api` - Documentación

### 2️⃣ Hacer cambios

Trabaja en tu rama normalmente:

```bash
git add .
git commit -m "feat: descripción clara del cambio"
git push origin feature/nombre-descriptivo
```

### 3️⃣ Crear Pull Request

En GitHub:
1. Abre un **New Pull Request**
2. Elige `develop` como rama de destino (**base**), no `main`
3. Escribe descripción clara (qué hace, por qué, cómo probar)
4. Asigna a tu colaboradora para review

Plantilla de PR:
```markdown
## Descripción
Qué hace este PR

## Por qué
Por qué es necesario este cambio

## Cómo probar
Pasos para verificar que funciona

## Checklist
- [ ] Probado en Android
- [ ] Probado en iPhone
- [ ] Documentación actualizada (si aplica)
- [ ] Sin conflictos con develop
```

### 4️⃣ Review y aprobación

- La otra colaboradora revisa el código
- Puede pedir cambios con comentarios
- Si todo está bien, aprueba el PR

### 5️⃣ Juntar en develop

Una vez aprobado, en GitHub usa **Squash and merge** y borra la rama.

### 6️⃣ Publicar una versión

Cuando `develop` esté probada, abre un PR de `develop` a `main` y usa **Create a merge commit** (no *Squash*, para que las dos ramas no se desincronicen).

## Resolver conflictos

Si hay conflictos al mergear:

```bash
# Actualiza tu rama con develop
git fetch origin
git merge origin/develop

# Resuelve conflictos manualmente en tu editor
# Después:
git add .
git commit -m "fix: resolver conflictos con develop"
git push origin feature/nombre-descriptivo
```

## Sincronizar localmente

Antes de empezar trabajo nuevo:

```bash
git checkout develop
git pull origin develop
```

## Recomendaciones

✅ **Haz**
- Commits frecuentes con mensajes claros
- PRs pequeños y enfocados (más fáciles de revisar)
- Usa Draft PR si el trabajo está en progreso
- Comunica cambios importantes antes de implementar

❌ **Evita**
- Mergear cambios sin review
- Commits muy grandes con muchos cambios
- Push directo a main o develop
- Mensajes de commit vagos ("arreglé cosas")

## Tareas frecuentes

### Descartar cambios locales
```bash
git checkout -- archivo.txt
```

### Ver commits de una rama
```bash
git log develop..feature/mi-rama
```

### Cambiar de rama sin commitear
```bash
git stash
git checkout otra-rama
# Después vuelves:
git checkout feature/mi-rama
git stash pop
```
