# MathPath

**Tutor adaptativo de álgebra y geometría analítica** para estudiantes de 15 años en adelante.

MathPath acompaña al estudiante mientras resuelve problemas: explica paso a paso, detecta en qué punto se equivoca, adapta la dificultad según su desempeño y organiza un calendario de repaso con base en sus errores más frecuentes.

Proyecto desarrollado por el equipo para el **Hackathon Unichack (UNICON)**.

---

## Funcionalidades

| Módulo | Qué hace |
|---|---|
| **Tutor** | Resuelve un problema escrito o fotografiado, paso a paso, con explicaciones claras. |
| **Práctica** | El estudiante resuelve a mano, escribe su procedimiento y MathPath señala el paso exacto donde se equivocó. |
| **Examen** | Modo evaluación sin pistas, sin gráfica y sin soluciones hasta que el estudiante envía sus respuestas. Calificación y desglose al final. |
| **Calendario** | Genera sesiones de repaso espaciadas (1, 3 y 7 días) para los tres patrones de error más repetidos, y permite exportarlas. |
| **Diagnóstico** | Tres ejercicios iniciales para ajustar la dificultad al nivel del estudiante. |
| **Streak de errores** | Registra los errores recurrentes y los muestra como patrones a reforzar. |
| **Gráfica interactiva** | Gráfica de Desmos para visualizar rectas, parábolas y cónicas (desactivada durante el examen). |

## Stack tecnológico

- **Next.js** (App Router) y **TypeScript**
- **Supabase** para persistencia y sincronización
- **Desmos** para gráficas interactivas
- Modelo de lenguaje para generar y resolver ejercicios, con rutas de API dedicadas

## Estructura del repositorio

```
Unichack/
├── README.md          Este archivo
├── .gitignore
└── mathpath/          Aplicación MathPath
    ├── app/           Páginas y rutas de API (solve, breakdown, generate-exam, grade-exam, evaluate-attempt)
    ├── components/    Vistas: Tutor, Práctica, Examen, Calendario, Diagnóstico, etc.
    ├── lib/           Lógica de IA, Supabase, calendario de repaso y exportación .ics
    ├── context/       Estado global de la aplicación
    ├── supabase/      Esquema de base de datos (schema.sql)
    └── types/         Tipos compartidos
```

## Puesta en marcha rápida

Requisitos: **Node.js 18+** y **npm**.

```bash
cd mathpath
cp .env.example .env.local   # después llena tus claves
npm install
npm run dev
```

Abre `http://localhost:3000` (si el puerto está ocupado, Next.js usará otro, por ejemplo `3001`).

> **Importante:** el archivo `.env.local` contiene claves privadas. Nunca lo subas a GitHub; el `.gitignore` ya lo excluye.

## Flujo de trabajo en equipo

```bash
git pull                          # antes de empezar a trabajar
git add .
git commit -m "descripción del cambio"
git push                          # al terminar
```

## Equipo

- **Sergio Alejandro Vera Martínez**
- **Héctor Giovani García Alvarado**
- **Nicolás Martínez Ramírez**

## Próximos pasos

- Ampliar el banco de ejercicios de geometría analítica.
- Medir el avance del estudiante a lo largo de semanas, no solo por sesión.
- Pruebas automatizadas para las rutas de API.
