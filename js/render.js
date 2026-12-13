(function (P) {
  'use strict';

  var escapeHtml = P.utils.escapeHtml;
  var ICONS = P.utils.ICONS;

  function updateProgressAndWidget() {
    var state = P.state;
    var totalAll = P.LESSONS.length;
    var doneAll = P.LESSONS.filter(function (l) {
      return state.completedIds.has(l.id);
    }).length;

    document.getElementById('headerProgressDone').textContent = String(doneAll);
    document.getElementById('headerProgressTotal').textContent = String(totalAll);

    var scopeLessons = P.store.getLessonsForTab(state.activeTab);
    var scopeTotal = scopeLessons.length;
    var scopeDone = scopeLessons.filter(function (l) {
      return state.completedIds.has(l.id);
    }).length;
    var scopePercent = scopeTotal > 0 ? Math.round((scopeDone / scopeTotal) * 100) : 0;

    var tabObj = P.TABS.find(function (t) {
      return t.id === state.activeTab;
    });
    var labelText = (state.activeTab === 'articles' || state.activeTab === 'tips')
      ? 'Все уроки'
      : (tabObj ? tabObj.label : 'Все уроки');

    document.getElementById('sectionProgressLabel').textContent = labelText;
    document.getElementById('sectionProgressText').textContent = scopeDone + ' / ' + scopeTotal + ' (' + scopePercent + '%)';
    document.getElementById('resetProgressBtn').classList.toggle('is-hidden', doneAll === 0);

    // Segmented progress bar: 1 segment per lesson in scope
    var bar = document.getElementById('sectionProgressBar');
    bar.setAttribute('aria-valuemax', String(scopeTotal));
    bar.setAttribute('aria-valuenow', String(scopeDone));
    var segsHtml = '';
    for (var i = 0; i < scopeTotal; i++) {
      segsHtml += '<i class="s' + (i < scopeDone ? ' on' : '') + '"></i>';
    }
    bar.innerHTML = segsHtml;

    // Next lesson widget
    var nextLesson = scopeLessons.find(function (l) {
      return !state.completedIds.has(l.id);
    }) || P.LESSONS.find(function (l) {
      return !state.completedIds.has(l.id);
    });

    var queryEl = document.getElementById('nextLessonQuery');
    var widget = document.getElementById('nextLessonWidget');

    if (nextLesson) {
      if (queryEl) {
        queryEl.textContent = (state.activeTab === 'db' || state.activeTab === 'demo2024' || state.activeTab === 'demo2026')
          ? "SELECT * FROM lessons WHERE track = '" + state.activeTab + "' AND passed = 0 LIMIT 1;"
          : 'SELECT * FROM lessons WHERE passed = 0 LIMIT 1;';
      }
      var hasNotes = Boolean(nextLesson.notes);
      widget.innerHTML =
        '<h2 id="nextLessonHeading" class="next-heading">Следующий урок</h2>' +
        '<div class="meta">' +
          '<span>' + escapeHtml(nextLesson.category) + ' · #' + escapeHtml(nextLesson.num) + '</span>' +
          '<span class="mark' + (hasNotes ? '' : ' no') + '">' + (hasNotes ? 'Конспект' : 'Видео и код') + '</span>' +
        '</div>' +
        '<p class="next-lesson-title">' + escapeHtml(nextLesson.title) + '</p>' +
        '<div class="next-actions">' +
          '<button type="button" data-open-lesson="' + escapeHtml(nextLesson.id) + '" class="btn pri">' +
            (hasNotes ? 'Открыть урок и конспект' : 'Открыть урок и разбор') +
          '</button>' +
          '<a href="' + escapeHtml(nextLesson.vk) + '" target="_blank" rel="noopener noreferrer" class="btn">' +
            ICONS.vk + 'VK Видео' +
          '</a>' +
        '</div>';
    } else {
      if (queryEl) {
        queryEl.textContent = 'SELECT COUNT(*) AS passed FROM lessons; -- ' + totalAll + ' / ' + totalAll;
      }
      widget.innerHTML =
        '<h2 id="nextLessonHeading" class="next-heading">Курс завершён</h2>' +
        '<div class="meta"><span>100%</span><span class="mark">Готово</span></div>' +
        '<p class="next-lesson-title">Все ' + totalAll + ' видеоуроков отмечены как пройденные</p>' +
        '<p class="next-lesson-sub">Повторите сложные темы в разделе шпаргалок или проверьте чек-лист перед экзаменом.</p>' +
        '<div class="next-actions">' +
          '<button type="button" data-go-tab="articles" class="btn pri">Открыть шпаргалки</button>' +
        '</div>';
    }

    widget.querySelectorAll('[data-open-lesson]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        P.modals.openLessonModal(btn.getAttribute('data-open-lesson'), true);
      });
    });

    widget.querySelectorAll('[data-go-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        P.app.setActiveTab(btn.getAttribute('data-go-tab'), true);
      });
    });
  }

  function renderTabs() {
    var state = P.state;
    var container = document.getElementById('mainTabs');
    container.innerHTML = P.TABS.map(function (tab) {
      var isActive = state.activeTab === tab.id;
      var count = P.store.getTabCount(tab.id);
      return (
        '<button type="button" role="tab" aria-selected="' + isActive + '" data-tab-id="' + tab.id + '" class="tab' + (isActive ? ' on' : '') + '">' +
          '<span>' + escapeHtml(tab.label) + '</span> ' +
          '<b>' + count + '</b>' +
        '</button>'
      );
    }).join('');

    container.querySelectorAll('[data-tab-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        P.app.setActiveTab(btn.getAttribute('data-tab-id'), true);
      });
    });
  }

  function renderTagFilters() {
    var state = P.state;
    var isLessonTab = state.activeTab !== 'articles' && state.activeTab !== 'tips';
    var bar = document.getElementById('lessonControlsBar');
    bar.classList.toggle('is-hidden', !isLessonTab);
    if (!isLessonTab) return;

    var availableTags = P.store.getAllTagsForTab(state.activeTab);

    // Drop any selected tags that don't exist in the current tab
    Array.from(state.selectedTags).forEach(function (t) {
      if (availableTags.indexOf(t) === -1) {
        state.selectedTags.delete(t);
      }
    });

    // Build quick tag list: preferred QUICK_TAGS present in tab + any selected tags not yet shown, capped neatly
    var quickList = [];
    (P.QUICK_TAGS || []).forEach(function (t) {
      if (availableTags.indexOf(t) !== -1 && quickList.indexOf(t) === -1) {
        quickList.push(t);
      }
    });
    availableTags.forEach(function (t) {
      if (quickList.length < 6 && quickList.indexOf(t) === -1) {
        quickList.push(t);
      }
    });
    state.selectedTags.forEach(function (t) {
      if (quickList.indexOf(t) === -1) {
        quickList.push(t);
      }
    });

    var totalTagCount = availableTags.length;
    var selectedCount = state.selectedTags.size;
    var allTagsLabel = 'Все теги (' + totalTagCount + ')' + (selectedCount > 0 ? ' · ' + selectedCount : '');

    var container = document.getElementById('quickTagsGroup');
    container.innerHTML =
      '<span class="tags-prefix">Теги</span>' +
      quickList.map(function (tag) {
        var active = state.selectedTags.has(tag);
        return (
          '<button type="button" data-quick-tag="' + escapeHtml(tag) + '" aria-pressed="' + active + '" class="chip' + (active ? ' on' : '') + '">' +
            escapeHtml(tag) +
          '</button>'
        );
      }).join('') +
      '<button type="button" id="openAllTagsBtn" aria-expanded="false" class="chip chip-all-tags">' +
        escapeHtml(allTagsLabel) +
      '</button>' +
      (selectedCount > 0 ? '<button type="button" id="clearQuickTagsBtn" class="btn-inline-link">Сбросить</button>' : '');

    container.querySelectorAll('[data-quick-tag]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tag = btn.getAttribute('data-quick-tag');
        if (state.selectedTags.has(tag)) {
          state.selectedTags.delete(tag);
        } else {
          state.selectedTags.add(tag);
        }
        state.visibleLimit = P.PAGE_SIZE || 6;
        renderTagFilters();
        renderContent();
      });
    });

    var openAllBtn = document.getElementById('openAllTagsBtn');
    if (openAllBtn) {
      openAllBtn.addEventListener('click', P.modals.openTagsModal);
    }

    var clearTagsBtn = document.getElementById('clearQuickTagsBtn');
    if (clearTagsBtn) {
      clearTagsBtn.addEventListener('click', function () {
        state.selectedTags.clear();
        state.visibleLimit = P.PAGE_SIZE || 6;
        renderTagFilters();
        renderContent();
      });
    }

    document.querySelectorAll('[data-view-mode]').forEach(function (btn) {
      var active = btn.getAttribute('data-view-mode') === state.viewMode;
      btn.classList.toggle('on', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderEmptyState(message) {
    return (
      '<div class="empty-box">' +
        '<p class="empty-msg">' + escapeHtml(message) + '</p>' +
        '<button type="button" id="resetFiltersBtn" class="btn">Сбросить фильтры</button>' +
      '</div>'
    );
  }

  function bindEmptyReset() {
    var btn = document.getElementById('resetFiltersBtn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var state = P.state;
      state.searchQuery = '';
      state.selectedTags.clear();
      state.hideCompleted = false;
      state.visibleLimit = P.PAGE_SIZE || 6;
      document.getElementById('searchInput').value = '';
      document.getElementById('clearSearchBtn').classList.add('is-hidden');
      document.getElementById('searchKbdHint').classList.remove('is-hidden');
      document.getElementById('hideCompletedToggle').checked = false;
      renderTagFilters();
      renderContent();
    });
  }

  function renderArticles(area, query) {
    var filtered = P.ARTICLES.filter(function (a) {
      if (!query) return true;
      var hay = (a.title + ' ' + a.summary + ' ' + a.category + ' ' + a.blocks.map(function (b) {
        return (b.text || '') + ' ' + (b.code || '') + ' ' + (b.items ? b.items.join(' ') : '');
      }).join(' ')).toLowerCase();
      return hay.indexOf(query) !== -1;
    });

    if (filtered.length === 0) {
      area.innerHTML = renderEmptyState('По вашему запросу статей не найдено.');
      bindEmptyReset();
      return;
    }

    area.innerHTML =
      '<div class="articles-grid">' +
      filtered.map(function (article) {
        return (
          '<article data-open-article="' + escapeHtml(article.id) + '" tabindex="0" role="button" class="article-card">' +
            '<div class="article-top">' +
              '<span>' + escapeHtml(article.category) + '</span>' +
              '<span>' + escapeHtml(article.readTime) + '</span>' +
            '</div>' +
            '<h2 class="article-title">' + escapeHtml(article.title) + '</h2>' +
            '<p class="article-summary">' + escapeHtml(article.summary) + '</p>' +
            '<div class="article-foot">Открыть шпаргалку →</div>' +
          '</article>'
        );
      }).join('') +
      '</div>';

    area.querySelectorAll('[data-open-article]').forEach(function (card) {
      var open = function () {
        P.modals.openArticleModal(card.getAttribute('data-open-article'), true);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderTips(area, query) {
    var state = P.state;
    var filtered = P.TIPS.filter(function (t) {
      if (!query) return true;
      return (
        t.question.toLowerCase().indexOf(query) !== -1 ||
        t.answer.toLowerCase().indexOf(query) !== -1 ||
        t.tag.toLowerCase().indexOf(query) !== -1 ||
        (t.code && t.code.toLowerCase().indexOf(query) !== -1)
      );
    });

    if (filtered.length === 0) {
      area.innerHTML = renderEmptyState('По вашему запросу подсказок не найдено.');
      bindEmptyReset();
      return;
    }

    area.innerHTML =
      '<div class="tips-list">' +
      filtered.map(function (tip) {
        var isOpen = state.openTipId === tip.id || Boolean(query);
        return (
          '<div class="tip-row' + (isOpen ? ' is-open' : '') + '">' +
            '<button type="button" data-tip-id="' + escapeHtml(tip.id) + '" aria-expanded="' + isOpen + '" class="tip-trigger">' +
              '<div class="tip-head">' +
                '<span class="tag">' + escapeHtml(tip.tag) + '</span>' +
                '<h3 class="tip-question">' + escapeHtml(tip.question) + '</h3>' +
              '</div>' +
              '<span class="tip-toggle-icon" aria-hidden="true">' + (isOpen ? '−' : '+') + '</span>' +
            '</button>' +
            (isOpen
              ? '<div class="tip-panel">' +
                  '<p class="tip-answer">' + escapeHtml(tip.answer) + '</p>' +
                  (tip.code
                    ? '<div class="code-block" style="margin-top:14px;">' +
                        '<pre class="code-pre code-scroll"><code>' + escapeHtml(tip.code) + '</code></pre>' +
                      '</div>'
                    : '') +
                '</div>'
              : '') +
          '</div>'
        );
      }).join('') +
      '</div>';

    area.querySelectorAll('[data-tip-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-tip-id');
        state.openTipId = state.openTipId === id ? null : id;
        renderContent();
      });
    });
  }

  function renderLessonActions(lesson) {
    var hasNotes = Boolean(lesson.notes);
    return (
      '<div class="acts">' +
        '<button type="button" data-open-lesson="' + escapeHtml(lesson.id) + '" class="btn pri">' +
          (hasNotes ? 'Конспект и видео' : 'Открыть разбор') +
        '</button>' +
        '<a class="btn" href="' + escapeHtml(lesson.vk) + '" target="_blank" rel="noopener noreferrer">' +
          ICONS.vk + 'VK Видео' +
        '</a>' +
        '<a class="btn" href="' + escapeHtml(lesson.yt) + '" target="_blank" rel="noopener noreferrer">' +
          ICONS.yt + 'YouTube' +
        '</a>' +
      '</div>'
    );
  }

  function renderLessons(area, query) {
    var state = P.state;
    var filtered = P.store.filterLessons(state.activeTab, state.selectedTags, state.hideCompleted, query);

    if (filtered.length === 0) {
      area.innerHTML = renderEmptyState('Нет уроков, подходящих под выбранные фильтры.');
      bindEmptyReset();
      return;
    }

    var shownCount = Math.min(state.visibleLimit, filtered.length);
    var visible = filtered.slice(0, shownCount);
    var hasMore = shownCount < filtered.length;

    var listHtml = '';
    if (state.viewMode === 'grid') {
      listHtml =
        '<div class="lesson-grid">' +
        visible.map(function (lesson) {
          var done = state.completedIds.has(lesson.id);
          var hasNotes = Boolean(lesson.notes);
          return (
            '<article class="lesson-card' + (done ? ' done' : '') + '">' +
              '<div class="lesson-card-top">' +
                '<div class="meta">' +
                  '<span>' + escapeHtml(lesson.category) + ' · #' + escapeHtml(lesson.num) + '</span>' +
                  '<span class="mark' + (hasNotes ? '' : ' no') + '">' + (hasNotes ? 'Конспект' : 'Видео и код') + '</span>' +
                '</div>' +
                '<input type="checkbox" class="chk" data-toggle-done="' + escapeHtml(lesson.id) + '"' + (done ? ' checked' : '') + ' aria-label="' + (done ? 'Урок пройден' : 'Отметить урок пройденным') + '" />' +
              '</div>' +
              '<h3 class="ttl" data-open-lesson="' + escapeHtml(lesson.id) + '">' + escapeHtml(lesson.title) + '</h3>' +
              '<div class="tags">' +
                (lesson.tags || []).slice(0, 3).map(function (t) {
                  return '<span class="tag">' + escapeHtml(t) + '</span>';
                }).join('') +
              '</div>' +
              renderLessonActions(lesson) +
            '</article>'
          );
        }).join('') +
        '</div>';
    } else {
      listHtml =
        '<div class="timeline-list">' +
          '<div class="timeline-rail" aria-hidden="true"></div>' +
          visible.map(function (lesson) {
            var done = state.completedIds.has(lesson.id);
            var hasNotes = Boolean(lesson.notes);
            return (
              '<article class="row' + (done ? ' done' : '') + '">' +
                '<label class="node">' +
                  '<input type="checkbox" class="chk" data-toggle-done="' + escapeHtml(lesson.id) + '"' + (done ? ' checked' : '') + ' aria-label="' + (done ? 'Урок пройден' : 'Отметить урок пройденным') + '" />' +
                '</label>' +
                '<div class="col">' +
                  '<div class="meta">' +
                    '<span>' + escapeHtml(lesson.category) + ' · #' + escapeHtml(lesson.num) + '</span>' +
                    '<span class="mark' + (hasNotes ? '' : ' no') + '">' + (hasNotes ? 'Конспект' : 'Видео и код') + '</span>' +
                  '</div>' +
                  '<h3 class="ttl" data-open-lesson="' + escapeHtml(lesson.id) + '">' + escapeHtml(lesson.title) + '</h3>' +
                  '<div class="tags">' +
                    (lesson.tags || []).slice(0, 3).map(function (t) {
                      return '<span class="tag">' + escapeHtml(t) + '</span>';
                    }).join('') +
                  '</div>' +
                '</div>' +
                renderLessonActions(lesson) +
              '</article>'
            );
          }).join('') +
        '</div>';
    }

    var footerHtml =
      '<div class="catalog-footer">' +
        '<span class="catalog-shown">Показано ' + shownCount + ' из ' + filtered.length + '</span>' +
        (hasMore ? '<button type="button" id="showMoreLessonsBtn" class="btn catalog-more-btn">Показать ещё</button>' : '') +
      '</div>';

    area.innerHTML = listHtml + footerHtml;

    area.querySelectorAll('[data-open-lesson]').forEach(function (el) {
      el.addEventListener('click', function () {
        P.modals.openLessonModal(el.getAttribute('data-open-lesson'), true);
      });
    });

    area.querySelectorAll('[data-toggle-done]').forEach(function (chk) {
      chk.addEventListener('change', function (e) {
        e.stopPropagation();
        P.store.toggleLessonDone(chk.getAttribute('data-toggle-done'));
      });
    });

    var moreBtn = document.getElementById('showMoreLessonsBtn');
    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        state.visibleLimit += (P.PAGE_SIZE || 6);
        renderContent();
      });
    }
  }

  function renderContent() {
    var area = document.getElementById('contentArea');
    var query = P.state.searchQuery.trim().toLowerCase();

    if (P.state.activeTab === 'articles') {
      renderArticles(area, query);
      return;
    }
    if (P.state.activeTab === 'tips') {
      renderTips(area, query);
      return;
    }
    renderLessons(area, query);
  }

  P.render = {
    updateProgressAndWidget: updateProgressAndWidget,
    renderTabs: renderTabs,
    renderTagFilters: renderTagFilters,
    renderContent: renderContent
  };
})(window.PORTAL);
