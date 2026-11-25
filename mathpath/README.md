# MathPath – Tutor adaptativo de matemáticas

Álgebra y geometría analítica para estudiantes de 15+: diagnóstico exprés, tutor paso a paso con gráfica Desmos en vivo, práctica con Streak de Errores, examen sin ayudas y calendario de repaso (.ics).

## Arranque
```bash
npm install
cp .env.example .env.local   # pon tu OPENAI_API_KEY
npm run dev                  # http://localhost:3000
```
Sin `OPENAI_API_KEY` funcionan los 3 ejemplos del Tutor, el Diagnóstico y el Calendario; las funciones de IA muestran un error claro.

## Supabase (opcional)
Ejecuta `supabase/schema.sql` en el SQL Editor y define `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Sin ellas todo se guarda en `localStorage`.
Las políticas RLS del esquema son abiertas (MVP sin login); cámbialas antes de producción.

## Rutas de IA
`/api/solve` · `/api/breakdown` · `/api/evaluate-attempt` · `/api/generate-exam` · `/api/grade-exam`
