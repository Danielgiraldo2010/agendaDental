# Agenda Dental 🦷

Sistema de gestión de citas para consultorio odontológico. Construido con Next.js 14, Neon PostgreSQL y autenticación JWT propia.

## Stack

- **Frontend/Backend:** Next.js 14 App Router + TypeScript
- **Base de datos:** Neon (PostgreSQL serverless)
- **Autenticación:** JWT con cookies httpOnly
- **UI:** TailwindCSS + shadcn/ui
- **Deploy:** Vercel

## Funcionalidades

- Login seguro con JWT
- Vista semanal de agenda
- Vista lista con filtros
- Crear, editar y eliminar citas
- Cambio rápido de estado (Pendiente, Confirmado, En proceso, Finalizado, Cancelado)
- Validación de conflictos de horario
- Slots de 20 minutos (8:00-12:00 y 13:00-17:00)
- Búsqueda de pacientes
- Estadísticas semanales
- Responsive mobile-first

## Instalación local

1. Clona el repositorio:
   ```bash
   git clone https://github.com/Danielgiraldo2010/agendaDental.git
   cd agendaDental
   ```

2. Instala dependencias:
   ```bash
   npm install
   ```

3. Crea el archivo `.env.local` basado en `.env.example`:
   ```bash
   cp .env.example .env.local
   ```

4. Completa las variables en `.env.local`:
   ```
   DATABASE_URL=tu_connection_string_de_neon
   JWT_SECRET=tu_secreto_generado
   ```

5. Ejecuta el schema en Neon SQL Editor (`neon/schema.sql`)

6. Inicia el servidor:
   ```bash
   npm run dev
   ```

7. Entra en `http://localhost:3000`
   - Email: `auxiliar@clinica.com`
   - Contraseña: `Admin1234`

## Deploy en Vercel

1. Sube el proyecto a GitHub
2. Ve a [vercel.com](https://vercel.com) → **Add New Project** → importa el repo
3. En **Environment Variables** agrega:
   - `DATABASE_URL` → tu connection string de Neon
   - `JWT_SECRET` → tu secreto JWT
4. Click **Deploy**

## Variables de entorno requeridas

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Connection string de Neon PostgreSQL |
| `JWT_SECRET` | Secreto para firmar tokens JWT (mín. 32 caracteres) |

> ⚠️ Nunca subas `.env.local` al repositorio. Está incluido en `.gitignore`.
