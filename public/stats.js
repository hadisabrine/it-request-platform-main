(() => {
  const dataNode = document.getElementById('stats-data');
  if (!dataNode || typeof Chart === 'undefined') return;

  const parse = value => {
    try { return JSON.parse(value || '{}'); } catch { return {}; }
  };
  const byStatus = parse(dataNode.dataset.status);
  const byPriority = parse(dataNode.dataset.priority);
  const byCategory = parse(dataNode.dataset.category);
  const palette = {
    green: '#07864e',
    lime: '#79cf55',
    blue: '#4aa7d8',
    amber: '#e3ad39',
    grey: '#b5c1bb',
    red: '#dc6660'
  };
  const commonLegend = {
    position: 'bottom',
    labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 7, boxHeight: 7, padding: 14, color: '#52665d', font: { family: 'Inter', size: 10 } }
  };

  const statusCanvas = document.getElementById('statusChart');
  if (statusCanvas) {
    new Chart(statusCanvas, {
      type: 'doughnut',
      data: {
        labels: ['En attente', 'En cours', 'Résolues', 'Fermées'],
        datasets: [{
          data: [byStatus.OPEN || 0, byStatus.IN_PROGRESS || 0, byStatus.RESOLVED || 0, byStatus.CLOSED || 0],
          backgroundColor: [palette.amber, palette.blue, palette.green, palette.grey],
          borderColor: '#fff',
          borderWidth: 3,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '67%',
        plugins: { legend: commonLegend }
      }
    });
  }

  const priorityCanvas = document.getElementById('priorityChart');
  if (priorityCanvas) {
    new Chart(priorityCanvas, {
      type: 'bar',
      data: {
        labels: ['Basse', 'Moyenne', 'Haute', 'Urgente'],
        datasets: [{
          data: [byPriority.LOW || 0, byPriority.MEDIUM || 0, byPriority.HIGH || 0, byPriority.URGENT || 0],
          backgroundColor: [palette.lime, palette.amber, palette.blue, palette.red],
          borderRadius: 6,
          borderSkipped: false,
          barThickness: 17
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, ticks: { precision: 0, color: '#718078', font: { size: 9 } }, grid: { color: '#edf2ee' }, border: { display: false } },
          y: { ticks: { color: '#52665d', font: { size: 10 } }, grid: { display: false }, border: { display: false } }
        }
      }
    });
  }

  const categoryCanvas = document.getElementById('categoryChart');
  if (categoryCanvas) {
    const labels = Object.keys(byCategory);
    const values = Object.values(byCategory);
    new Chart(categoryCanvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: labels.map((_, index) => [palette.green, palette.blue, palette.lime, palette.amber, '#7c9bd1', '#68b8aa'][index % 6]),
          borderRadius: 6,
          borderSkipped: false,
          barThickness: 18
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, ticks: { precision: 0, color: '#718078', font: { size: 9 } }, grid: { color: '#edf2ee' }, border: { display: false } },
          y: { ticks: { color: '#52665d', font: { size: 10 } }, grid: { display: false }, border: { display: false } }
        }
      }
    });
  }
})();