-- =============================================
-- SCHEMA NEON POSTGRESQL
-- =============================================

-- Tabla de usuarios (para autenticación propia)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabla de citas
CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name TEXT NOT NULL,
  document TEXT NOT NULL,
  procedure TEXT NOT NULL,
  observations TEXT,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendiente'
    CHECK (status IN ('pendiente', 'confirmado', 'en_proceso', 'finalizado', 'cancelado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_name);

-- =============================================
-- CREAR USUARIO INICIAL (auxiliar)
-- Reemplaza el hash por uno generado con bcrypt
-- Puedes generarlo en: https://bcrypt-generator.com (rounds: 10)
-- Contraseña de ejemplo: Admin1234
-- =============================================
INSERT INTO users (email, name, password_hash)
VALUES (
  'auxiliar@clinica.com',
  'Auxiliar Dental',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'
)
ON CONFLICT (email) DO NOTHING;
