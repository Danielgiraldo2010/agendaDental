-- =============================================
-- INSTRUCCIONES NEON + VERCEL
-- =============================================

-- 1. CONFIGURAR NEON
--    a. Ve a https://neon.tech y crea una cuenta gratuita
--    b. Crea un nuevo proyecto (elige la región más cercana)
--    c. En el dashboard, copia la "Connection string" que luce así:
--       postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
--    d. Ve a "SQL Editor" y ejecuta el contenido de schema.sql

-- 2. CONFIGURAR VARIABLES DE ENTORNO LOCALES
--    Crea el archivo .env.local en la raíz del proyecto:
--
--    DATABASE_URL=postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
--    JWT_SECRET=un_string_largo_aleatorio_minimo_32_caracteres

-- 3. GENERAR JWT_SECRET seguro (ejecuta en terminal):
--    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

-- 4. USUARIO POR DEFECTO
--    El schema.sql crea un usuario con:
--    Email:      auxiliar@clinica.com
--    Contraseña: Admin1234
--    Cámbiala después del primer login o modifica el hash en schema.sql
--    Para generar un nuevo hash: https://bcrypt-generator.com (rounds: 10)

-- 5. DEPLOY EN VERCEL
--    a. Sube el proyecto a GitHub
--    b. Ve a https://vercel.com → "Add New Project" → importa el repo
--    c. En "Environment Variables" agrega:
--       DATABASE_URL  → tu connection string de Neon
--       JWT_SECRET    → tu secreto generado
--    d. Click "Deploy"
--    Vercel detecta Next.js automáticamente.

-- 6. COMANDOS LOCALES
--    npm install       → instala dependencias
--    npm run dev       → inicia en localhost:3000
--    npm run build     → compila para producción
