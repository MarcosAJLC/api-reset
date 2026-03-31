DROP TABLE IF EXISTS photo CASCADE;
DROP TABLE IF EXISTS student_workout_plan CASCADE;
DROP TABLE IF EXISTS student CASCADE;
DROP TABLE IF EXISTS workout_plan CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS training_center CASCADE;
DROP TYPE IF EXISTS student_status CASCADE;

CREATE TYPE student_status AS ENUM (
  'active',
  'inactive'
);

CREATE TABLE training_center (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'trainer',
  training_center_id INTEGER 
    REFERENCES training_center(id) 
    ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE workout_plan (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_by UUID 
    REFERENCES users(id) 
    ON DELETE CASCADE,
  training_center_id INTEGER 
    REFERENCES training_center(id) 
    ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT unique_plan_per_center
  UNIQUE (name, training_center_id)
);

CREATE TABLE student (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  lastname TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  age INTEGER NOT NULL,
  weight NUMERIC(5,2) NOT NULL,
  height INTEGER NOT NULL,
  status student_status DEFAULT 'active',
  created_by UUID 
    REFERENCES users(id) 
    ON DELETE CASCADE,
  training_center_id INTEGER 
    REFERENCES training_center(id) 
    ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE student_workout_plan (
  student_id INTEGER
    REFERENCES student(id)
    ON DELETE CASCADE,
  workout_plan_name TEXT,
  training_center_id INTEGER,
  PRIMARY KEY (student_id, workout_plan_name),
  FOREIGN KEY (workout_plan_name, training_center_id)
    REFERENCES workout_plan(name, training_center_id)
    ON DELETE CASCADE
);

CREATE TABLE photo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id INTEGER 
    REFERENCES student(id) 
    ON DELETE CASCADE,
  url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE training_center
ADD COLUMN created_by_admin UUID
REFERENCES users(id)
ON DELETE SET NULL;