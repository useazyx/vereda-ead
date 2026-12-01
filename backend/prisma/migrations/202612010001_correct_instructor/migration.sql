-- Corrige somente os cursos originais que ainda têm o crédito antigo.
UPDATE "Course"
SET "instructor" = 'Guilherme Silveira'
WHERE "slug" IN ('dados-com-sql', 'aprender-com-autonomia')
  AND "instructor" = 'Felipe Moreira Silva';
