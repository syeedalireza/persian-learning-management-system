export enum Role {
    ADMIN = 'admin',
    TEACHER = 'teacher',
    STUDENT = 'student',
    MANAGER = 'manager', // Restored for Secretariat
    INSTRUCTOR = 'teacher', // Alias for backward compatibility if needed, but better to update code
    PARENT = 'parent',
}
