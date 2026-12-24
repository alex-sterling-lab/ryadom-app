import { Json, Profile, Task } from '../../contract/types';

export function makeAnswer(choice: 'agree' | 'reject', comment: string, profile: Profile, selected: string | null, at = new Date().toISOString()): Json {
  if (choice === 'reject' && !comment.trim()) throw new Error('comment');
  return { choice, comment: comment.trim(), actor_id: profile.id, actor_name: profile.name, at, selected };
}
export function answerDetails(task: Task) {
  const answer = task.answer;
  if (!answer || Array.isArray(answer) || typeof answer !== 'object') return null;
  return typeof answer.actor_name === 'string' && typeof answer.at === 'string' && !Number.isNaN(Date.parse(answer.at)) ? { name: answer.actor_name, at: answer.at, choice: answer.choice, comment: answer.comment, selected: answer.selected } : null;
}
