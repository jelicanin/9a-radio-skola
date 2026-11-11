import { createHash } from 'node:crypto';

export function fingerprint(question) {
  const content = {
    question: question.question,
    image: question.image?.src ?? null,
    answers: question.answers.map(answer => ({
      id: answer.id,
      text: answer.text ?? '',
      image: answer.image?.src ?? null,
    })),
  };
  return createHash('sha256').update(JSON.stringify(content)).digest('hex');
}
