(() => {
  const cardsContainer = document.getElementById("cards-container");
  const searchInput = document.getElementById("search-input");
  const eraFilters = document.getElementById("era-filters");
  const sortToggle = document.getElementById("sort-toggle");
  const sortLabel = document.getElementById("sort-label");
  const printBtn = document.getElementById("print-btn");
  const emptyState = document.getElementById("empty-state");
  const resetFiltersBtn = document.getElementById("reset-filters-btn");
  const totalCountEl = document.getElementById("total-count");
  const visibleCountEl = document.getElementById("visible-count");

  let activeEra = "all";
  let searchQuery = "";
  let sortAsc = true;

  // Assign strict chronological index based on birthYear
  const sortedMaster = [...PHILOSOPHERS]
    .sort((a, b) => a.birthYear - b.birthYear)
    .map((philosopher, idx) => ({
      ...philosopher,
      chronologicalIndex: idx + 1
    }));

  totalCountEl.textContent = String(sortedMaster.length);

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function matchesQuery(p, q) {
    if (!q) return true;
    const haystack = [
      p.name,
      p.nameEn,
      p.dates,
      p.region,
      p.school,
      p.summary,
      p.works,
      p.quote,
      ...(p.keywords || [])
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  }

  function renderCards() {
    const q = searchQuery.trim().toLowerCase();
    let list = sortedMaster.filter((p) => {
      const eraOk = activeEra === "all" || p.era === activeEra;
      return eraOk && matchesQuery(p, q);
    });

    if (!sortAsc) {
      list = [...list].reverse();
    }

    visibleCountEl.textContent = String(list.length);

    if (list.length === 0) {
      cardsContainer.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");

    const fragments = [];
    let lastEra = null;

    for (const p of list) {
      const eraInfo = ERAS[p.era];
      if (activeEra === "all" && !q && p.era !== lastEra) {
        fragments.push(`
          <div class="era-divider">
            <h2>${escapeHtml(eraInfo.label)}</h2>
            <span class="era-range">${escapeHtml(eraInfo.range)}</span>
          </div>
        `);
        lastEra = p.era;
      }

      const keywordsHtml = (p.keywords || [])
        .map((kw) => `<span class="keyword-tag">#${escapeHtml(kw)}</span>`)
        .join("");

      fragments.push(`
        <article
          class="philosopher-card"
          data-era="${escapeHtml(p.era)}"
          tabindex="0"
          role="button"
          aria-pressed="false"
          aria-label="${escapeHtml(p.name)} 카드 뒤집기"
        >
          <div class="card-inner">
            <div class="card-face card-front">
              <div class="card-top">
                <span class="card-order">NO. ${String(p.chronologicalIndex).padStart(2, "0")}</span>
                <span class="era-badge ${escapeHtml(eraInfo.badgeClass)}">${escapeHtml(eraInfo.label)}</span>
              </div>

              <header class="card-header">
                <h3>
                  ${escapeHtml(p.name)}
                  <span class="name-en">${escapeHtml(p.nameEn)}</span>
                </h3>
              </header>

              <div class="meta-row">
                <span class="meta-item"><strong>생몰:</strong> ${escapeHtml(p.dates)}</span>
                <span class="meta-item"><strong>지역:</strong> ${escapeHtml(p.region)}</span>
                <span class="meta-item"><strong>사조:</strong> ${escapeHtml(p.school)}</span>
              </div>

              <div class="keywords">${keywordsHtml}</div>

              <div class="card-works">
                <strong>주요 저서:</strong> ${escapeHtml(p.works)}
              </div>

              <div class="flip-hint">
                <span>클릭하여 핵심 사상 · 명언 보기</span>
                <span class="flip-icon" aria-hidden="true">↻</span>
              </div>
            </div>

            <div class="card-face card-back">
              <div class="card-top">
                <span class="card-order">NO. ${String(p.chronologicalIndex).padStart(2, "0")}</span>
                <span class="era-badge ${escapeHtml(eraInfo.badgeClass)}">${escapeHtml(eraInfo.label)}</span>
              </div>

              <div class="card-back-title">
                <strong>${escapeHtml(p.name)}</strong>
                <span class="card-back-en">${escapeHtml(p.nameEn)}</span>
              </div>

              <div class="card-back-section">
                <span class="back-label">핵심 사상</span>
                <p class="card-summary">${escapeHtml(p.summary)}</p>
              </div>

              <div class="card-back-section card-back-quote-wrap">
                <span class="back-label">대표 명언</span>
                <blockquote class="card-quote">“${escapeHtml(p.quote)}”</blockquote>
              </div>

              <div class="flip-hint flip-hint-back">
                <span>클릭하여 앞면으로</span>
                <span class="flip-icon" aria-hidden="true">↺</span>
              </div>
            </div>
          </div>
        </article>
      `);
    }

    cardsContainer.innerHTML = fragments.join("");
  }

  function toggleCardFlip(card) {
    const isFlipped = card.classList.toggle("is-flipped");
    card.setAttribute("aria-pressed", String(isFlipped));
  }

  cardsContainer.addEventListener("click", (e) => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) return;
    const card = e.target.closest(".philosopher-card");
    if (!card) return;
    toggleCardFlip(card);
  });

  cardsContainer.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".philosopher-card");
    if (!card) return;
    e.preventDefault();
    toggleCardFlip(card);
  });

  eraFilters.addEventListener("click", (e) => {
    const btn = e.target.closest(".era-btn");
    if (!btn) return;
    eraFilters.querySelectorAll(".era-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeEra = btn.dataset.era || "all";
    renderCards();
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderCards();
  });

  sortToggle.addEventListener("click", () => {
    sortAsc = !sortAsc;
    sortLabel.textContent = sortAsc ? "오래된 순 (연대순)" : "최신 순 (역순)";
    renderCards();
  });

  printBtn.addEventListener("click", () => {
    window.print();
  });

  resetFiltersBtn.addEventListener("click", () => {
    activeEra = "all";
    searchQuery = "";
    searchInput.value = "";
    sortAsc = true;
    sortLabel.textContent = "오래된 순 (연대순)";
    eraFilters.querySelectorAll(".era-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.era === "all");
    });
    renderCards();
  });

  renderCards();
})();
