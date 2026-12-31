(() => {
  const table = document.getElementById('requests-table');
  const summary = document.getElementById('page-summary');
  const pagination = document.getElementById('pagination');
  if (!table || !summary || !pagination) return;

  const tbody = table.querySelector('tbody');
  const originalRows = Array.from(tbody.querySelectorAll('.request-row'));
  const rows = [...originalRows];
  const pageSize = 5;
  const priorityOrder = { LOW: 1, MEDIUM: 2, HIGH: 3, URGENT: 4 };
  const statusOrder = { OPEN: 1, IN_PROGRESS: 2, RESOLVED: 3, CLOSED: 4 };
  let page = 1;
  let sortKey = 'date';
  let sortDirection = -1;

  const valueFor = (row, key) => {
    const value = row.dataset[key] || '';
    if (key === 'date') return Number(value);
    if (key === 'priority') return priorityOrder[value] || 0;
    if (key === 'status') return statusOrder[value] || 0;
    return value.toLocaleLowerCase('fr');
  };

  const makeButton = (label, className, action, disabled = false, ariaLabel = label) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `page-button ${className}`.trim();
    button.textContent = label;
    button.setAttribute('aria-label', ariaLabel);
    button.disabled = disabled;
    button.addEventListener('click', action);
    return button;
  };

  const render = () => {
    const total = rows.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    page = Math.min(page, pageCount);
    tbody.replaceChildren(...rows.slice((page - 1) * pageSize, page * pageSize));

    if (!total) {
      summary.textContent = 'Affichage de 0 demande';
      pagination.replaceChildren();
      return;
    }

    const first = (page - 1) * pageSize + 1;
    const last = Math.min(page * pageSize, total);
    summary.textContent = `Affichage de ${first} à ${last} sur ${total} demande${total === 1 ? '' : 's'}`;
    pagination.replaceChildren();
    pagination.append(makeButton('‹', '', () => { page -= 1; render(); }, page === 1, 'Page précédente'));
    for (let number = 1; number <= pageCount; number += 1) {
      pagination.append(makeButton(String(number), number === page ? 'is-active' : '', () => { page = number; render(); }, false, `Page ${number}`));
    }
    pagination.append(makeButton('›', '', () => { page += 1; render(); }, page === pageCount, 'Page suivante'));
  };

  table.querySelectorAll('.sort-button').forEach(button => {
    button.addEventListener('click', () => {
      const nextKey = button.dataset.sort;
      sortDirection = sortKey === nextKey ? -sortDirection : 1;
      sortKey = nextKey;
      rows.sort((left, right) => {
        const a = valueFor(left, sortKey);
        const b = valueFor(right, sortKey);
        return (typeof a === 'number' ? a - b : a.localeCompare(b, 'fr')) * sortDirection;
      });
      page = 1;
      render();
    });
  });

  render();
})();