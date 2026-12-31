const Anthropic = require('@anthropic-ai/sdk');

let anthropic;
function getAnthropicClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not configured.');
  }
  if (!anthropic) anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return anthropic;
}

const CATEGORIES = ['Materiel', 'Logiciel', 'Reseau', 'Compte', 'Autre'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

async function suggestClassification(title, description) {
  const prompt = `Tu es un assistant qui classe des tickets de support IT internes.

Voici une demande :
Titre : ${title}
Description : ${description}

Choisis :
- une catégorie parmi : ${CATEGORIES.join(', ')}
- une priorité parmi : ${PRIORITIES.join(', ')}

Réponds UNIQUEMENT avec un objet JSON valide, sans texte autour, au format exact :
{"category": "...", "priority": "..."}`;

  const response = await getAnthropicClient().messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 100,
    messages: [{ role: 'user', content: prompt }],
  });

  const raw = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim();

  const cleaned = raw.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned);

  const category = CATEGORIES.includes(parsed.category) ? parsed.category : 'Autre';
  const priority = PRIORITIES.includes(parsed.priority) ? parsed.priority : 'MEDIUM';

  return { category, priority };
}

module.exports = { suggestClassification };