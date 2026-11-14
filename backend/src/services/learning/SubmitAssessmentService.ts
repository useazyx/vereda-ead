/**
 * SubmitAssessmentService.ts - Rotinas de learning da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.1
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.1 (2026-11-13): Preserva o limite mínimo de aprovação sem arredondar para cima
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import { prisma } from "../../config/prisma.js"
import { AppError } from "../../utils/AppError.js"
interface Answer {
  question_id: string
  answer_index: number
}
export class SubmitAssessmentService {
  async execute(user_id: string, course_id: string, answers: Answer[]) {
    return prisma.$transaction(async (tx) => {
      const enrollment = await tx.enrollment.findUnique({
        where: { user_id_course_id: { user_id, course_id } },
        include: {
          user: true,
          completions: true,
          course: { include: { lessons: true, questions: { orderBy: { id: "asc" } } } },
        },
      })
      if (!enrollment)
        throw new AppError(403, "EnrollmentRequired", "Matricule-se no curso primeiro.")
      await tx.$queryRaw`SELECT id FROM "Enrollment" WHERE id = ${enrollment.id} FOR UPDATE`
      const { course } = enrollment
      if (!course.lessons.length || enrollment.completions.length !== course.lessons.length)
        throw new AppError(400, "LessonsPending", "Conclua todas as aulas antes da avaliação.")
      if (
        !course.questions.length ||
        answers.length !== course.questions.length ||
        new Set(answers.map((a) => a.question_id)).size !== answers.length
      )
        throw new AppError(400, "InvalidAnswers", "Responda todas as questões, uma vez cada.")
      const feedback = course.questions.map((question) => {
        const answer = answers.find((a) => a.question_id === question.id)
        if (!answer || answer.answer_index >= question.options.length)
          throw new AppError(
            400,
            "InvalidAnswers",
            "Uma das respostas não corresponde à avaliação.",
          )
        return {
          question_id: question.id,
          correct: answer.answer_index === question.correct_index,
          explanation: question.explanation,
          correct_index: question.correct_index,
        }
      })
      const score = Math.floor(
        (feedback.filter((f) => f.correct).length / course.questions.length) * 100,
      )
      const passed = score >= 70
      await tx.attempt.create({ data: { enrollment_id: enrollment.id, score } })
      const certificate = passed
        ? await tx.certificate.upsert({
            where: { enrollment_id: enrollment.id },
            update: {},
            create: {
              enrollment_id: enrollment.id,
              student_name: enrollment.user.full_name,
              course_title: course.title,
              duration_minutes: course.duration_minutes,
            },
          })
        : null
      return { score, passed, feedback, certificate }
    })
  }
}
