export interface User {
  id: string
  full_name: string
  email: string
  role: "STUDENT" | "ADMIN"
  created_at: string
}
export interface Lesson {
  id: string
  title: string
  module_title: string
  position: number
  duration_minutes: number
  content: string
  video_url?: string | null
}
export interface Question {
  id: string
  prompt: string
  options: string[]
  correct_index?: number
  explanation?: string
}
export interface Course {
  id: string
  title: string
  slug: string
  description: string
  category: string
  level: string
  instructor: string
  duration_minutes: number
  image: string
  published: boolean
  lessons: Lesson[]
  questions?: Question[]
  _count: { lessons: number; enrollments: number }
}
export interface Certificate {
  id: string
  student_name: string
  course_title: string
  duration_minutes: number
  issued_at: string
}
export interface Enrollment {
  id: string
  course_id: string
  enrolled_at: string
  course: Course
  progress: number
  completions: { lesson_id: string }[]
  attempts: { score: number; created_at: string }[]
  certificate: Certificate | null
}
export interface Learning extends Course {
  questions: Question[]
  enrollment: Enrollment
}
export interface Assessment {
  score: number
  passed: boolean
  feedback: { question_id: string; correct: boolean; explanation: string; correct_index: number }[]
  certificate: Certificate | null
}
