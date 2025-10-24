-- Users table for all roles
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'lecturer', 'principal_lecturer', 'program_leader')),
    name VARCHAR(255) NOT NULL,
    faculty VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
    id SERIAL PRIMARY KEY,
    course_code VARCHAR(50) UNIQUE NOT NULL,
    course_name VARCHAR(255) NOT NULL,
    lecturer_id INTEGER REFERENCES users(id),
    stream VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Classes table
CREATE TABLE IF NOT EXISTS classes (
    id SERIAL PRIMARY KEY,
    class_name VARCHAR(255) NOT NULL,
    faculty VARCHAR(255) NOT NULL,
    total_registered_students INTEGER DEFAULT 0,
    venue VARCHAR(255),
    scheduled_time TIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
    id SERIAL PRIMARY KEY,
    lecturer_id INTEGER REFERENCES users(id),
    class_id INTEGER REFERENCES classes(id),
    course_id INTEGER REFERENCES courses(id),
    week_of_reporting VARCHAR(50) NOT NULL,
    date_of_lecture DATE NOT NULL,
    actual_students_present INTEGER NOT NULL,
    topic_taught TEXT NOT NULL,
    learning_outcomes TEXT NOT NULL,
    recommendations TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ratings table
CREATE TABLE IF NOT EXISTS ratings (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES users(id),
    report_id INTEGER REFERENCES reports(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert some sample data for testing
INSERT INTO users (email, password, name, role, faculty) VALUES
('lecturer@luct.ac.ls', '$2a$10$exampleHash', 'Dr. John Smith', 'lecturer', 'ICT'),
('student@luct.ac.ls', '$2a$10$exampleHash', 'Alice Johnson', 'student', 'ICT'),
('principal@luct.ac.ls', '$2a$10$exampleHash', 'Prof. David Wilson', 'principal_lecturer', 'ICT')
ON CONFLICT (email) DO NOTHING;

INSERT INTO courses (course_code, course_name, stream) VALUES
('DIWA2110', 'Web Application Development', 'ICT'),
('DINM2110', 'Network Management', 'ICT')
ON CONFLICT (course_code) DO NOTHING;