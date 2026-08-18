/* ═══════════════════════════════════════════════════════════
   NEXUS DASHBOARD — Interactive JavaScript
   Charts, Animations, Theme Toggle, Sidebar Logic
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─────────────────────────────────────────────
     THEME TOGGLE
     ───────────────────────────────────────────── */
  const html = document.documentElement;
  const themeBtn = document.getElementById('themeToggle');
  const stored = localStorage.getItem('nexus-theme');

  if (stored) html.setAttribute('data-theme', stored);

  themeBtn?.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('nexus-theme', next);
    updateChartsTheme();
  });


  /* ─────────────────────────────────────────────
     SIDEBAR TOGGLE
     ───────────────────────────────────────────── */
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const toggleBtn = document.getElementById('sidebarToggle');
  const closeBtn = document.getElementById('sidebarClose');

  function openSidebar()  { sidebar.classList.add('open'); overlay.classList.add('active'); }
  function closeSidebar() { sidebar.classList.remove('open'); overlay.classList.remove('active'); }

  toggleBtn?.addEventListener('click', () => {
    if (window.innerWidth < 992) openSidebar();
  });
  closeBtn?.addEventListener('click', closeSidebar);
  overlay?.addEventListener('click', closeSidebar);


  /* ─────────────────────────────────────────────
     ANIMATED COUNTERS
     ───────────────────────────────────────────── */
  function animateCounters() {
    document.querySelectorAll('.stat-value[data-count]').forEach(el => {
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const isDecimal = el.dataset.decimal === 'true';
      const isCurrency = el.textContent.includes('$');
      const duration = 1600;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // easeOutExpo
        const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = ease * target;

        if (isDecimal) {
          el.textContent = current.toFixed(1) + suffix;
        } else if (isCurrency) {
          el.textContent = '$' + Math.floor(current).toLocaleString('en-US');
        } else {
          el.textContent = Math.floor(current).toLocaleString('en-US') + suffix;
        }

        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  // Trigger on intersection
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounters();
        counterObserver.disconnect();
      }
    });
  }, { threshold: 0.3 });

  const firstCard = document.querySelector('.stat-card');
  if (firstCard) counterObserver.observe(firstCard);


  /* ─────────────────────────────────────────────
     GOAL BAR ANIMATION (Intersection Observer)
     ───────────────────────────────────────────── */
  const goalObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.goal-fill[data-animate]').forEach((bar, i) => {
          setTimeout(() => bar.classList.add('animated'), i * 150);
        });
        goalObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.goals-list').forEach(el => goalObserver.observe(el));


  /* ─────────────────────────────────────────────
     CHART.JS — SHARED CONFIG
     ───────────────────────────────────────────── */

  // Utility: Convert hex color to rgba string
  function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function getThemeColors() {
    const isDark = html.getAttribute('data-theme') === 'dark';
    return {
      gridColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)',
      tickColor: isDark ? '#64748b' : '#94a3b8',
      tooltipBg: isDark ? '#1e293b' : '#ffffff',
      tooltipText: isDark ? '#f1f5f9' : '#0f172a',
      tooltipBorder: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
    };
  }

  Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
  Chart.defaults.responsive = true;
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.plugins.legend.display = false;
  Chart.defaults.animation = { duration: 1200, easing: 'easeOutQuart' };

  const charts = {};


  /* ─────────────────────────────────────────────
     SPARKLINE MINI-CHARTS
     ───────────────────────────────────────────── */
  function createSparkline(containerId, data, color) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const canvas = document.createElement('canvas');
    canvas.height = 32;
    container.appendChild(canvas);

    new Chart(canvas, {
      type: 'line',
      data: {
        labels: data.map((_, i) => i),
        datasets: [{
          data: data,
          borderColor: color,
          borderWidth: 2,
          fill: true,
          backgroundColor: hexToRgba(color, 0.12),
          pointRadius: 0,
          tension: 0.4,
        }]
      },
      options: {
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: { x: { display: false }, y: { display: false } },
        animation: { duration: 1500 },
        elements: { line: { borderCapStyle: 'round' } }
      }
    });
  }

  createSparkline('sparkRevenue',    [28, 35, 42, 38, 51, 49, 60, 55, 68, 72, 78, 84], '#6366f1');
  createSparkline('sparkOrders',     [120, 145, 132, 168, 155, 180, 172, 198, 210, 195, 225, 240], '#8b5cf6');
  createSparkline('sparkCustomers',  [800, 850, 920, 880, 960, 1020, 980, 1050, 1100, 1080, 1150, 1200], '#10b981');
  createSparkline('sparkConversion', [3.8, 4.1, 3.9, 4.5, 4.2, 4.8, 4.6, 5.1, 4.9, 5.2, 4.7, 4.8], '#06b6d4');


  /* ─────────────────────────────────────────────
     REVENUE CHART — Area
     ───────────────────────────────────────────── */
  function createRevenueChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    const tc = getThemeColors();

    charts.revenue = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          {
            label: 'Revenue',
            data: [32000, 38000, 42000, 45000, 52000, 48000, 58000, 62000, 68000, 72000, 78000, 84254],
            borderColor: '#6366f1',
            borderWidth: 2.5,
            fill: true,
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: '#6366f1',
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 3,
          },
          {
            label: 'Expenses',
            data: [22000, 25000, 28000, 30000, 33000, 31000, 36000, 38000, 40000, 42000, 44000, 46000],
            borderColor: '#8b5cf6',
            borderWidth: 2,
            borderDash: [6, 4],
            fill: false,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: '#8b5cf6',
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 3,
          }
        ]
      },
      options: {
        interaction: { intersect: false, mode: 'index' },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: tc.tickColor, font: { size: 11 } },
            border: { display: false },
          },
          y: {
            grid: { color: tc.gridColor, drawBorder: false },
            ticks: {
              color: tc.tickColor,
              font: { size: 11 },
              callback: v => '$' + (v / 1000) + 'k',
              maxTicksLimit: 6,
            },
            border: { display: false },
            beginAtZero: true,
          }
        },
        plugins: {
          tooltip: {
            backgroundColor: tc.tooltipBg,
            titleColor: tc.tooltipText,
            bodyColor: tc.tooltipText,
            borderColor: tc.tooltipBorder,
            borderWidth: 1,
            padding: 12,
            cornerRadius: 10,
            titleFont: { weight: '600', size: 13 },
            bodyFont: { size: 12 },
            displayColors: true,
            boxPadding: 4,
            callbacks: {
              label: ctx => ` ${ctx.dataset.label}: $${ctx.parsed.y.toLocaleString()}`,
            }
          }
        }
      }
    });
  }

  createRevenueChart();


  /* ─────────────────────────────────────────────
     TRAFFIC SOURCES — Doughnut
     ───────────────────────────────────────────── */
  function createTrafficChart() {
    const ctx = document.getElementById('trafficChart');
    if (!ctx) return;
    const tc = getThemeColors();

    const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];
    const labels = ['Organic Search', 'Direct', 'Social Media', 'Referral', 'Email'];
    const data = [18200, 12400, 9600, 5100, 2900];

    charts.traffic = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: colors,
          borderColor: 'transparent',
          borderWidth: 0,
          hoverOffset: 8,
          spacing: 3,
          borderRadius: 4,
        }]
      },
      options: {
        cutout: '72%',
        plugins: {
          tooltip: {
            backgroundColor: tc.tooltipBg,
            titleColor: tc.tooltipText,
            bodyColor: tc.tooltipText,
            borderColor: tc.tooltipBorder,
            borderWidth: 1,
            padding: 12,
            cornerRadius: 10,
            callbacks: {
              label: ctx => {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = ((ctx.parsed / total) * 100).toFixed(1);
                return ` ${ctx.label}: ${(ctx.parsed / 1000).toFixed(1)}k (${pct}%)`;
              }
            }
          }
        }
      }
    });

    // Build legend
    const legendContainer = document.getElementById('trafficLegend');
    labels.forEach((label, i) => {
      const item = document.createElement('div');
      item.className = 'legend-item';
      item.innerHTML = `<span class="legend-dot" style="background:${colors[i]}"></span>${label}`;
      legendContainer.appendChild(item);
    });
  }

  createTrafficChart();


  /* ─────────────────────────────────────────────
     WEEKLY PERFORMANCE — Grouped Bar
     ───────────────────────────────────────────── */
  function createPerformanceChart() {
    const ctx = document.getElementById('performanceChart');
    if (!ctx) return;
    const tc = getThemeColors();

    charts.performance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          {
            label: 'Actual',
            data: [480, 520, 610, 540, 690, 450, 380],
            backgroundColor: '#6366f1',
            borderRadius: 6,
            borderSkipped: false,
            barPercentage: 0.6,
            categoryPercentage: 0.65,
          },
          {
            label: 'Target',
            data: [500, 500, 550, 550, 600, 400, 350],
            backgroundColor: 'rgba(99, 102, 241, 0.15)',
            borderRadius: 6,
            borderSkipped: false,
            barPercentage: 0.6,
            categoryPercentage: 0.65,
            borderWidth: 1.5,
            borderColor: 'rgba(99, 102, 241, 0.25)',
          }
        ]
      },
      options: {
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: tc.tickColor, font: { size: 11 } },
            border: { display: false },
          },
          y: {
            grid: { color: tc.gridColor, drawBorder: false },
            ticks: { color: tc.tickColor, font: { size: 11 }, maxTicksLimit: 5 },
            border: { display: false },
            beginAtZero: true,
          }
        },
        plugins: {
          tooltip: {
            backgroundColor: tc.tooltipBg,
            titleColor: tc.tooltipText,
            bodyColor: tc.tooltipText,
            borderColor: tc.tooltipBorder,
            borderWidth: 1,
            padding: 12,
            cornerRadius: 10,
          }
        }
      }
    });
  }

  createPerformanceChart();


  /* ─────────────────────────────────────────────
     SALES BY REGION — Horizontal Bar
     ───────────────────────────────────────────── */
  function createRegionChart() {
    const ctx = document.getElementById('regionChart');
    if (!ctx) return;
    const tc = getThemeColors();

    charts.region = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East', 'Africa'],
        datasets: [{
          label: 'Revenue',
          data: [34200, 28100, 22800, 12400, 8600, 4200],
          backgroundColor: ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'],
          borderRadius: 6,
          borderSkipped: false,
          barThickness: 18,
        }]
      },
      options: {
        indexAxis: 'y',
        scales: {
          x: {
            grid: { color: tc.gridColor, drawBorder: false },
            ticks: {
              color: tc.tickColor,
              font: { size: 11 },
              callback: v => '$' + (v / 1000) + 'k',
              maxTicksLimit: 5,
            },
            border: { display: false },
            beginAtZero: true,
          },
          y: {
            grid: { display: false },
            ticks: { color: tc.tickColor, font: { size: 11 } },
            border: { display: false },
          }
        },
        plugins: {
          tooltip: {
            backgroundColor: tc.tooltipBg,
            titleColor: tc.tooltipText,
            bodyColor: tc.tooltipText,
            borderColor: tc.tooltipBorder,
            borderWidth: 1,
            padding: 12,
            cornerRadius: 10,
            callbacks: {
              label: ctx => ` Revenue: $${ctx.parsed.x.toLocaleString()}`,
            }
          }
        }
      }
    });
  }

  createRegionChart();


  /* ─────────────────────────────────────────────
     THEME UPDATE FOR CHARTS
     ───────────────────────────────────────────── */
  function updateChartsTheme() {
    const tc = getThemeColors();

    Object.values(charts).forEach(chart => {
      if (!chart) return;

      const xScale = chart.options.scales?.x;
      const yScale = chart.options.scales?.y;

      if (xScale) {
        if (xScale.grid) xScale.grid.color = tc.gridColor;
        if (xScale.ticks) xScale.ticks.color = tc.tickColor;
      }
      if (yScale) {
        if (yScale.grid) yScale.grid.color = tc.gridColor;
        if (yScale.ticks) yScale.ticks.color = tc.tickColor;
      }

      if (chart.options.plugins?.tooltip) {
        chart.options.plugins.tooltip.backgroundColor = tc.tooltipBg;
        chart.options.plugins.tooltip.titleColor = tc.tooltipText;
        chart.options.plugins.tooltip.bodyColor = tc.tooltipText;
        chart.options.plugins.tooltip.borderColor = tc.tooltipBorder;
      }

      chart.update('none');
    });
  }


  /* ─────────────────────────────────────────────
     CHART TAB SWITCHING (Revenue)
     ───────────────────────────────────────────── */
  const dataSets = {
    monthly: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      revenue: [32000, 38000, 42000, 45000, 52000, 48000, 58000, 62000, 68000, 72000, 78000, 84254],
      expenses: [22000, 25000, 28000, 30000, 33000, 31000, 36000, 38000, 40000, 42000, 44000, 46000],
    },
    weekly: {
      labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
      revenue: [12000, 15200, 14800, 18200, 16500, 19800, 21200, 23500],
      expenses: [8000, 9500, 10200, 11800, 10500, 12200, 13100, 14500],
    },
    daily: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      revenue: [3200, 4100, 3800, 5200, 6100, 4500, 3600],
      expenses: [2100, 2800, 2500, 3400, 3900, 2900, 2200],
    }
  };

  document.querySelectorAll('.chart-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelector('.chart-tab.active')?.classList.remove('active');
      tab.classList.add('active');

      const period = tab.dataset.period;
      const d = dataSets[period];
      if (charts.revenue && d) {
        charts.revenue.data.labels = d.labels;
        charts.revenue.data.datasets[0].data = d.revenue;
        charts.revenue.data.datasets[1].data = d.expenses;
        charts.revenue.update();
      }
    });
  });


  /* ─────────────────────────────────────────────
     SIDEBAR NAV — SECTION SWITCHING
     ───────────────────────────────────────────── */
  function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.page-section').forEach(sec => {
      sec.style.display = 'none';
    });
    // Show the target section
    const target = document.getElementById('section-' + sectionId);
    if (target) {
      target.style.display = '';
      // Scroll main content to top
      document.getElementById('mainContent')?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  document.querySelectorAll('.sidebar-nav .nav-item a[data-section]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = link.dataset.section;

      // Update active nav item
      document.querySelector('.sidebar-nav .nav-item.active')?.classList.remove('active');
      link.parentElement.classList.add('active');

      // Switch section
      showSection(section);

      if (window.innerWidth < 992) closeSidebar();
    });
  });

  // View All Transactions link
  document.getElementById('viewAllTransactions')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector('.sidebar-nav .nav-item.active')?.classList.remove('active');
    document.querySelector('[data-section="transactions"]')?.parentElement.classList.add('active');
    showSection('transactions');
  });


  /* ─────────────────────────────────────────────
     KEYBOARD SHORTCUT: Cmd/Ctrl+K → Focus Search
     ───────────────────────────────────────────── */
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      document.querySelector('.search-box input')?.focus();
    }
  });


  /* ═══════════════════════════════════════════════
     PROFILE DROPDOWN
     ═══════════════════════════════════════════════ */
  const userProfileBtn = document.getElementById('userProfileBtn');
  const profileDropdownPanel = document.getElementById('profileDropdownPanel');
  
  userProfileBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    profileDropdownPanel.classList.toggle('show');
    // close notif if open
    notifPanel?.classList.remove('open');
  });

  // Global closeProfileDropdown helper
  window.closeProfileDropdown = () => {
    profileDropdownPanel?.classList.remove('show');
  };

  /* ═══════════════════════════════════════════════
     FEATURE 1 — NOTIFICATION PANEL
     ═══════════════════════════════════════════════ */
  const notifBtn    = document.getElementById('notifBtn');
  const notifPanel  = document.getElementById('notifPanel');
  const notifBadge  = document.getElementById('notifBadge');
  const notifMarkAll = document.getElementById('notifMarkAll');
  let unreadCount = 5;

  notifBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    notifPanel.classList.toggle('open');
    // close profile if open
    profileDropdownPanel?.classList.remove('show');
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!document.getElementById('notifWrapper')?.contains(e.target)) {
      notifPanel?.classList.remove('open');
    }
    if (!document.querySelector('.user-dropdown-container')?.contains(e.target)) {
      profileDropdownPanel?.classList.remove('show');
    }
  });

  // Click individual notification to mark read
  document.querySelectorAll('.notif-item').forEach(item => {
    item.addEventListener('click', () => {
      if (item.classList.contains('unread')) {
        item.classList.remove('unread');
        item.classList.add('read');
        unreadCount = Math.max(0, unreadCount - 1);
        updateBadge();
      }
    });
  });

  // Mark all read
  notifMarkAll?.addEventListener('click', () => {
    document.querySelectorAll('.notif-item.unread').forEach(item => {
      item.classList.remove('unread');
      item.classList.add('read');
    });
    unreadCount = 0;
    updateBadge();
  });

  function updateBadge() {
    if (!notifBadge) return;
    if (unreadCount === 0) {
      notifBadge.classList.add('hidden');
    } else {
      notifBadge.classList.remove('hidden');
      notifBadge.textContent = unreadCount;
    }
  }


  /* ═══════════════════════════════════════════════
     FEATURE 2 — REUSABLE SEARCHABLE TABLE
     ═══════════════════════════════════════════════ */
  function initTable({ tableBodyId, searchId, filterId, prevId, nextId, pagesId, infoId, emptyId, rowsPerPage = 5 }) {
    const tbody  = document.getElementById(tableBodyId);
    const search = document.getElementById(searchId);
    const filter = document.getElementById(filterId);
    const prev   = document.getElementById(prevId);
    const next   = document.getElementById(nextId);
    const pages  = document.getElementById(pagesId);
    const info   = document.getElementById(infoId);
    const empty  = document.getElementById(emptyId);
    if (!tbody) return;

    const allRows = Array.from(tbody.querySelectorAll('tr'));
    let currentPage = 1;
    let filteredRows = [...allRows];

    // Sort state
    let sortCol = null, sortDir = 'asc';

    function getVisible() {
      const query  = search?.value.toLowerCase() || '';
      const status = filter?.value || 'all';
      return allRows.filter(row => {
        const text = row.textContent.toLowerCase();
        const rowStatus = row.dataset.status || '';
        return text.includes(query) && (status === 'all' || rowStatus === status);
      });
    }

    function render() {
      filteredRows = getVisible();
      const total = filteredRows.length;
      const totalPages = Math.max(1, Math.ceil(total / rowsPerPage));
      currentPage = Math.min(currentPage, totalPages);

      const start = (currentPage - 1) * rowsPerPage;
      const end   = Math.min(start + rowsPerPage, total);

      allRows.forEach(r => r.style.display = 'none');
      filteredRows.slice(start, end).forEach(r => r.style.display = '');

      if (info) info.textContent = total === 0 ? 'No entries' : `Showing ${start + 1}–${end} of ${total} entries`;
      if (empty) empty.style.display = total === 0 ? '' : 'none';

      if (prev) prev.disabled = currentPage <= 1;
      if (next) next.disabled = currentPage >= totalPages;

      // Page numbers
      if (pages) {
        pages.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
          const btn = document.createElement('button');
          btn.className = 'pag-num' + (i === currentPage ? ' active' : '');
          btn.textContent = i;
          btn.addEventListener('click', () => { currentPage = i; render(); });
          pages.appendChild(btn);
        }
      }
    }

    // Sortable headers
    const table = tbody.closest('table');
    table?.querySelectorAll('th.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const col = parseInt(th.dataset.col);
        if (sortCol === col) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
        else { sortCol = col; sortDir = 'asc'; }

        table.querySelectorAll('th').forEach(h => h.classList.remove('sort-asc', 'sort-desc'));
        th.classList.add('sort-' + sortDir);

        allRows.sort((a, b) => {
          const at = a.cells[col]?.textContent.trim() || '';
          const bt = b.cells[col]?.textContent.trim() || '';
          // Try numeric sort for Amount
          const an = parseFloat(at.replace(/[$,]/g, ''));
          const bn = parseFloat(bt.replace(/[$,]/g, ''));
          if (!isNaN(an) && !isNaN(bn)) return sortDir === 'asc' ? an - bn : bn - an;
          return sortDir === 'asc' ? at.localeCompare(bt) : bt.localeCompare(at);
        });
        allRows.forEach(r => tbody.appendChild(r));
        currentPage = 1;
        render();
      });
    });

    search?.addEventListener('input',  () => { currentPage = 1; render(); });
    filter?.addEventListener('change', () => { currentPage = 1; render(); });
    prev?.addEventListener('click',  () => { currentPage--; render(); });
    next?.addEventListener('click',  () => { currentPage++; render(); });

    render();
  }

  // Initialize both tables
  initTable({
    tableBodyId: 'dashTableBody', searchId: 'dashTableSearch', filterId: 'dashTableFilter',
    prevId: 'dashPagPrev', nextId: 'dashPagNext', pagesId: 'dashPagPages',
    infoId: 'dashTableInfo', emptyId: 'dashTableEmpty', rowsPerPage: 5
  });
  initTable({
    tableBodyId: 'txnTableBody', searchId: 'txnSearch', filterId: 'txnFilter',
    prevId: 'txnPagPrev', nextId: 'txnPagNext', pagesId: 'txnPagPages',
    infoId: 'txnTableInfo', emptyId: 'txnTableEmpty', rowsPerPage: 5
  });


  /* ═══════════════════════════════════════════════
     FEATURE 3 — LEAFLET SALES MAP
     ═══════════════════════════════════════════════ */
  if (document.getElementById('salesMap') && typeof L !== 'undefined') {
    const isDark = html.getAttribute('data-theme') === 'dark';

    const map = L.map('salesMap', {
      center: [25, 15],
      zoom: 2,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    // Tile layer — dark vs light
    function getTileUrl(dark) {
      return dark
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
    }

    let tileLayer = L.tileLayer(getTileUrl(isDark), {
      attribution: '&copy; <a href="https://www.openstreetmap.org">OpenStreetMap</a> contributors &copy; <a href="https://carto.com">CARTO</a>',
      maxZoom: 18,
    }).addTo(map);

    // Custom circle marker factory
    function circleMarker(color) {
      return L.divIcon({
        className: '',
        html: `<div style="width:20px;height:20px;border-radius:50%;background:${color};border:3px solid rgba(255,255,255,0.8);box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
    }

    const regions = [
      { name: 'North America', lat: 40,    lng: -95,   rev: '$34,200', orders: '1,420 orders', color: '#6366f1' },
      { name: 'Europe',        lat: 51,    lng: 10,    rev: '$28,100', orders: '1,104 orders', color: '#8b5cf6' },
      { name: 'Asia Pacific',  lat: 25,    lng: 115,   rev: '$22,800', orders: '980 orders',   color: '#06b6d4' },
      { name: 'Latin America', lat: -15,   lng: -60,   rev: '$12,400', orders: '512 orders',   color: '#10b981' },
      { name: 'Middle East',   lat: 25,    lng: 45,    rev: '$8,600',  orders: '338 orders',   color: '#f59e0b' },
      { name: 'Africa',        lat: 5,     lng: 20,    rev: '$4,200',  orders: '176 orders',   color: '#ef4444' },
    ];

    regions.forEach(r => {
      const marker = L.marker([r.lat, r.lng], { icon: circleMarker(r.color) });
      marker.bindPopup(`
        <div class="map-popup-title">${r.name}</div>
        <div class="map-popup-rev">${r.rev} revenue</div>
        <div class="map-popup-orders">${r.orders}</div>
      `);
      marker.addTo(map);
    });

    // Update map tiles on theme change
    const origThemeBtn = document.getElementById('themeToggle');
    origThemeBtn?.addEventListener('click', () => {
      setTimeout(() => {
        const dark = html.getAttribute('data-theme') === 'dark';
        map.removeLayer(tileLayer);
        tileLayer = L.tileLayer(getTileUrl(dark), {
          attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
          maxZoom: 18,
        }).addTo(map);
      }, 100);
    });
  }

});


/* ═══════════════════════════════════════════════════════════
   ANALYTICS — Charts (initialized on first section visit)
   ═══════════════════════════════════════════════════════════ */
let analyticsChartsInit = false;

function initAnalyticsCharts() {
  if (analyticsChartsInit) return;
  analyticsChartsInit = true;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const textColor = isDark ? '#8892a4' : '#6b7280';

  // Generate 30 days of random visitor data
  const labels = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(2026, 6, 10 + i);
    return d.toLocaleDateString('en', { month: 'short', day: 'numeric' });
  });
  const visitorData = Array.from({ length: 30 }, () => Math.floor(1200 + Math.random() * 1800));

  const vCtx = document.getElementById('visitorChart')?.getContext('2d');
  if (vCtx) {
    new Chart(vCtx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Visitors',
          data: visitorData,
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99,102,241,0.08)',
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 5,
          borderWidth: 2.5,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor, maxTicksLimit: 8 }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { color: gridColor } }
        }
      }
    });
  }

  const dCtx = document.getElementById('deviceChart')?.getContext('2d');
  if (dCtx) {
    const devChart = new Chart(dCtx, {
      type: 'doughnut',
      data: {
        labels: ['Desktop', 'Mobile', 'Tablet'],
        datasets: [{ data: [54, 36, 10], backgroundColor: ['#6366f1', '#10b981', '#f59e0b'], borderWidth: 0, hoverOffset: 6 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: { legend: { display: false } }
      }
    });

    // Build legend
    const legend = document.getElementById('deviceLegend');
    if (legend) {
      const items = [
        { label: 'Desktop', color: '#6366f1', pct: '54%' },
        { label: 'Mobile',  color: '#10b981', pct: '36%' },
        { label: 'Tablet',  color: '#f59e0b', pct: '10%' },
      ];
      legend.innerHTML = items.map(i =>
        `<div class="legend-item"><span class="legend-dot" style="background:${i.color}"></span><span class="legend-label">${i.label}</span><span class="legend-value">${i.pct}</span></div>`
      ).join('');
    }
  }
}

// Hook into section switching for Analytics
const _origShowSection = window._nexusShowSection;
document.addEventListener('DOMContentLoaded', () => {
  // Patch showSection after it's defined
  const origNavItems = document.querySelectorAll('[data-section]');
  origNavItems.forEach(el => {
    el.addEventListener('click', () => {
      if (el.dataset.section === 'analytics') {
        setTimeout(initAnalyticsCharts, 50);
      }
    });
  });
});


/* ═══════════════════════════════════════════════════════════
   CUSTOMERS TABLE
   ═══════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Init customers table using same reusable initTable (already defined above)
  if (typeof initTable === 'undefined') return;
  initTable({
    tableBodyId: 'custTableBody', searchId: 'custSearch', filterId: 'custFilter',
    prevId: 'custPagPrev', nextId: 'custPagNext', pagesId: 'custPagPages',
    infoId: 'custTableInfo', emptyId: 'custTableEmpty', rowsPerPage: 5
  });
});


/* ═══════════════════════════════════════════════════════════
   MESSAGES — Thread interaction
   ═══════════════════════════════════════════════════════════ */
const messages = [
  {
    name: 'Sarah Reynolds', initials: 'SR', color: '#6366f1', email: 'sarah.r@mail.com',
    thread: [
      { dir: 'incoming', text: 'Hi, I wanted to ask about my recent order #ORD-8841. It says processing but I placed it 3 days ago.', time: 'Aug 5 · 10:14 AM' },
      { dir: 'outgoing', text: "Hi Sarah! Thanks for reaching out. Your order is currently being prepared for dispatch. You'll receive a tracking number within 24 hours.", time: 'Aug 5 · 10:32 AM' },
      { dir: 'incoming', text: 'Thank you! Could you also confirm the delivery address?', time: 'Aug 5 · 10:45 AM' },
    ]
  },
  {
    name: 'Elena Popova', initials: 'EP', color: '#10b981', email: 'elena.p@studio.co',
    thread: [
      { dir: 'incoming', text: 'The iPad Air M2 arrived in perfect condition! Thank you so much for the fast delivery.', time: 'Aug 5 · 9:00 AM' },
      { dir: 'outgoing', text: "Wonderful to hear, Elena! Thank you for your order and the kind words. Enjoy your new iPad!", time: 'Aug 5 · 9:15 AM' },
    ]
  },
  {
    name: 'Marcus Chen', initials: 'MC', color: '#f59e0b', email: 'm.chen@corp.io',
    thread: [
      { dir: 'incoming', text: 'When will my Sony headphones be dispatched? I ordered them 2 days ago.', time: 'Aug 5 · 7:30 AM' },
      { dir: 'outgoing', text: 'Hi Marcus! Your headphones are currently low in stock. They will be dispatched within 2–3 business days. We apologize for the delay.', time: 'Aug 5 · 8:00 AM' },
    ]
  },
  {
    name: 'Ayumi Tanaka', initials: 'AT', color: '#8b5cf6', email: 'ayumi@design.jp',
    thread: [
      { dir: 'incoming', text: 'Could you help me with the return policy? I want to return the Apple Watch.', time: 'Aug 4 · 4:22 PM' },
      { dir: 'outgoing', text: 'Hi Ayumi! Our return policy allows returns within 30 days of purchase. Please visit the returns portal or reply here with your order number.', time: 'Aug 4 · 5:00 PM' },
    ]
  },
  {
    name: 'David Martinez', initials: 'DM', color: '#06b6d4', email: 'david.m@tech.co',
    thread: [
      { dir: 'incoming', text: 'Great service! Will definitely order again. The Samsung arrived on time and in perfect condition.', time: 'Aug 3 · 11:00 AM' },
      { dir: 'outgoing', text: 'Thank you so much, David! We look forward to serving you again. Have a great day!', time: 'Aug 3 · 11:20 AM' },
    ]
  }
];

function showMessage(index) {
  const msg = messages[index];
  if (!msg) return;

  // Mark item as read
  const items = document.querySelectorAll('.msg-item');
  if (items[index]) {
    items[index].classList.remove('unread');
    const dot = items[index].querySelector('.notif-unread-dot');
    if (dot) dot.style.display = 'none';
  }

  // Update thread header
  const nameEl = document.getElementById('msgThreadName');
  if (nameEl) nameEl.textContent = msg.name;

  const avatarEl = document.querySelector('.msg-thread-header .customer-avatar');
  if (avatarEl) {
    avatarEl.textContent = msg.initials;
    avatarEl.style.setProperty('--bg', msg.color);
  }

  const emailEl = document.querySelector('.msg-thread-header .customer-email');
  if (emailEl) emailEl.textContent = msg.email;

  // Render thread
  const body = document.getElementById('msgThreadBody');
  if (body) {
    body.innerHTML = msg.thread.map(b =>
      `<div class="msg-bubble ${b.dir}"><p>${b.text}</p><span class="msg-ts">${b.time}</span></div>`
    ).join('');
    body.scrollTop = body.scrollHeight;
  }

  // Store active for replies
  body.dataset.activeMsg = index;
}

function sendReply() {
  const input = document.getElementById('msgReplyInput');
  const body = document.getElementById('msgThreadBody');
  if (!input || !body || !input.value.trim()) return;

  const text = input.value.trim();
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit', hour12: true });

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble outgoing';
  bubble.innerHTML = `<p>${text}</p><span class="msg-ts">Just now · ${timeStr}</span>`;
  body.appendChild(bubble);
  body.scrollTop = body.scrollHeight;

  // Save to message thread
  const idx = parseInt(body.dataset.activeMsg || '0');
  if (messages[idx]) messages[idx].thread.push({ dir: 'outgoing', text, time: `Just now · ${timeStr}` });

  input.value = '';
}

// Allow Enter key to send
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('msgReplyInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendReply();
  });
});


/* ═══════════════════════════════════════════════════════════
   SETTINGS — Save + Dark Mode toggle
   ═══════════════════════════════════════════════════════════ */
function saveSettings() {
  // Show a quick toast-style confirmation
  const toast = document.createElement('div');
  toast.style.cssText = `
    position:fixed;bottom:32px;right:32px;z-index:9999;
    background:var(--accent-success);color:#fff;
    padding:14px 22px;border-radius:12px;
    font-size:0.9rem;font-weight:600;
    box-shadow:0 8px 32px rgba(0,0,0,0.25);
    display:flex;align-items:center;gap:8px;
    animation:slideUp 0.3s ease;
  `;
  toast.innerHTML = '<i class="bi bi-check-circle-fill"></i> Settings saved successfully!';
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// Wire dark mode toggle in Settings to the theme toggle button
document.addEventListener('DOMContentLoaded', () => {
  const dmToggle = document.getElementById('darkModeToggle');
  const themeBtn = document.getElementById('themeToggle');
  if (dmToggle && themeBtn) {
    dmToggle.addEventListener('change', () => {
      themeBtn.click(); // Trigger the existing theme toggle
      // Re-sync after a tick
      setTimeout(() => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        dmToggle.checked = isDark;
      }, 100);
    });
  }
});
