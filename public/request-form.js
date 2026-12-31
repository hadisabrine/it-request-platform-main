(() => {
  const button = document.getElementById('ai-suggest-btn');
  const titleInput = document.getElementById('request-title');
  const descriptionInput = document.getElementById('request-description');
  const categorySelect = document.getElementById('category-select');
  const prioritySelect = document.getElementById('priority-select');
  const status = document.getElementById('ai-suggest-status');
  if (!button || !titleInput || !descriptionInput || !categorySelect || !prioritySelect || !status) return;

  button.addEventListener('click', async () => {
    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    status.className = 'ai-suggest-status';

    if (!title || !description) {
      status.textContent = 'Renseignez le titre et la description avant de demander une suggestion.';
      status.classList.add('is-error');
      return;
    }

    button.disabled = true;
    status.textContent = 'Analyse en cours…';

    try {
      const response = await fetch('/requests/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.error || 'La suggestion est indisponible pour le moment.');
      if ([...categorySelect.options].some(option => option.value === result.category)) categorySelect.value = result.category;
      if ([...prioritySelect.options].some(option => option.value === result.priority)) prioritySelect.value = result.priority;
      status.textContent = 'Suggestion appliquée. Vous pouvez modifier les choix avant l’envoi.';
      status.classList.add('is-success');
    } catch (error) {
      status.textContent = error.message || 'Erreur réseau, veuillez réessayer.';
      status.classList.add('is-error');
    } finally {
      button.disabled = false;
    }
  });
})();