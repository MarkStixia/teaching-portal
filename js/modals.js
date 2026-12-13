(function (P) {
  'use strict';

  var escapeHtml = P.utils.escapeHtml;
  var formatRichText = P.utils.formatRichText;
  var copyText = P.utils.copyText;
  var ICONS = P.utils.ICONS;

  /* ---------------- TAGS FILTER MODAL (Board 2) ---------------- */
  function renderTagsModalBody() {
    var state = P.state;
    var availableTags = P.store.getAllTagsForTab(state.activeTab);
    var grouped = [];
    var used = new Set();

    (P.TAG_GROUPS || []).forEach(function (g) {
      var present = g.tags.filter(function (t) {
        return availableTags.indexOf(t) !== -1;
      });
      if (present.length > 0) {
        grouped.push({ title: g.title, tags: present });
        present.forEach(function (t) { used.add(t); });
      }
    });

    var leftovers = availableTags.filter(function (t) { return !used.has(t); });
    if (leftovers.length > 0) {
      grouped.push({ title: 'Прочие', tags: leftovers });
    }

    var body = document.getElementById('tagsModalBody');
    body.innerHTML = grouped.map(function (g) {
      return (
        '<h3 class="tag-group-title">' + escapeHtml(g.title) + '</h3>' +
        '<div class="tag-group-wrap">' +
          g.tags.map(function (tag) {
            var active = state.draftTags.has(tag);
            return (
              '<button type="button" data-modal-tag="' + escapeHtml(tag) + '" aria-pressed="' + active + '" class="chip' + (active ? ' on' : '') + '">' +
                escapeHtml(tag) +
              '</button>'
            );
          }).join('') +
        '</div>'
      );
    }).join('');

    body.querySelectorAll('[data-modal-tag]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tag = btn.getAttribute('data-modal-tag');
        if (state.draftTags.has(tag)) {
          state.draftTags.delete(tag);
        } else {
          state.draftTags.add(tag);
        }
        renderTagsModalBody();
      });
    });

    var previewMatches = P.store.filterLessons(
      state.activeTab,
      state.draftTags,
      state.hideCompleted,
      state.searchQuery
    ).length;

    document.getElementById('tagsModalSelectedInfo').textContent = 'Выбрано: ' + state.draftTags.size;
    var applyBtn = document.getElementById('tagsModalApplyBtn');
    if (applyBtn) {
      applyBtn.textContent = 'Показать уроки (' + previewMatches + ')';
    }
  }

  function openTagsModal() {
    closeLessonModal(false);
    closeArticleModal(false);
    closeLegalModal();
    P.state.draftTags = new Set(P.state.selectedTags);
    renderTagsModalBody();
    var trigger = document.getElementById('openAllTagsBtn');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    document.getElementById('tagsModal').classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeTagsModal() {
    var modal = document.getElementById('tagsModal');
    if (modal.classList.contains('is-hidden')) return;
    modal.classList.add('is-hidden');
    document.body.style.overflow = '';
    var trigger = document.getElementById('openAllTagsBtn');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  function applyTagsModal() {
    P.state.selectedTags = new Set(P.state.draftTags);
    P.state.visibleLimit = P.PAGE_SIZE || 6;
    closeTagsModal();
    P.render.renderTagFilters();
    P.render.renderContent();
  }

  function resetDraftTags() {
    P.state.draftTags.clear();
    renderTagsModalBody();
  }

  /* ---------------- LESSON MODAL ---------------- */
  function updateLessonDoneButton(lessonId) {
    var btn = document.getElementById('modalInlineDoneBtn');
    if (!btn) return;
    var done = P.state.completedIds.has(lessonId);
    btn.className = done ? 'btn pri' : 'btn';
    btn.textContent = done ? '✓ Урок пройден' : 'Отметить пройденным';
  }

  function updateLessonNavButtons(lessonId) {
    var idx = P.LESSONS.findIndex(function (l) {
      return l.id === lessonId;
    });
    var prevBtn = document.getElementById('modalPrevLessonBtn');
    var nextBtn = document.getElementById('modalNextLessonBtn');
    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx === -1 || idx >= P.LESSONS.length - 1;
    prevBtn.dataset.targetId = idx > 0 ? P.LESSONS[idx - 1].id : '';
    nextBtn.dataset.targetId = (idx !== -1 && idx < P.LESSONS.length - 1) ? P.LESSONS[idx + 1].id : '';
  }

  function renderNotesHtml(notes) {
    var exCount = (notes.examples || []).length;
    var errCount = (notes.mistakes || []).length;
    var extCount = (notes.extras || []).length;

    var navHtml =
      '<div class="notes-nav">' +
        '<button type="button" data-scroll-sec="note-sec-theory" class="notes-nav-btn">Теория</button>' +
        (exCount ? '<button type="button" data-scroll-sec="note-sec-examples" class="notes-nav-btn">Примеры SQL (' + exCount + ')</button>' : '') +
        (errCount ? '<button type="button" data-scroll-sec="note-sec-mistakes" class="notes-nav-btn notes-nav-btn--warn">Частые ошибки (' + errCount + ')</button>' : '') +
        (extCount ? '<button type="button" data-scroll-sec="note-sec-extras" class="notes-nav-btn">Дополнения (' + extCount + ')</button>' : '') +
      '</div>';

    var theoryBlocksHtml = (notes.theory || []).map(function (block) {
      if (block.type === 'subheading') {
        return '<h4 class="note-subheading">' + escapeHtml(block.text) + '</h4>';
      }
      if (block.type === 'paragraph') {
        return '<p class="note-paragraph">' + formatRichText(block.text) + '</p>';
      }
      if (block.type === 'list') {
        return (
          '<ul class="note-list">' +
          (block.items || []).map(function (item) {
            return '<li><span class="note-bullet">–</span><span>' + formatRichText(item) + '</span></li>';
          }).join('') +
          '</ul>'
        );
      }
      if (block.type === 'table') {
        return (
          '<div class="table-wrap">' +
            '<table class="data-table">' +
              '<thead><tr>' +
                (block.headers || []).map(function (h) {
                  return '<th>' + escapeHtml(h) + '</th>';
                }).join('') +
              '</tr></thead>' +
              '<tbody>' +
                (block.rows || []).map(function (row) {
                  return (
                    '<tr>' +
                      row.map(function (cell) {
                        return '<td>' + formatRichText(cell) + '</td>';
                      }).join('') +
                    '</tr>'
                  );
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>'
        );
      }
      return '';
    }).join('');

    var theorySection =
      '<section id="note-sec-theory" class="note-section">' +
        '<div class="note-section-head">' +
          '<h3 class="note-section-title">Теория и ключевые понятия</h3>' +
          (notes.dbContext ? '<span class="tag">БД: ' + escapeHtml(notes.dbContext) + '</span>' : '') +
        '</div>' +
        theoryBlocksHtml +
      '</section>';

    var examplesSection = exCount
      ? '<section id="note-sec-examples" class="note-section">' +
          '<div class="note-section-head">' +
            '<h3 class="note-section-title">Примеры SQL-запросов</h3>' +
          '</div>' +
          notes.examples.map(function (ex, idx) {
            return (
              '<div class="code-block">' +
                '<div class="code-block-head">' +
                  '<div class="code-block-meta">' +
                    '<span class="mark">' + escapeHtml(ex.lang || 'MySQL') + '</span>' +
                    '<span class="code-block-title">' + escapeHtml(ex.title) + '</span>' +
                  '</div>' +
                  '<button type="button" data-copy-example="' + idx + '" class="btn">Копировать</button>' +
                '</div>' +
                '<pre class="code-pre code-scroll"><code>' + escapeHtml(ex.code) + '</code></pre>' +
              '</div>'
            );
          }).join('') +
        '</section>'
      : '';

    var mistakesSection = errCount
      ? '<section id="note-sec-mistakes" class="note-section">' +
          '<div class="note-section-head">' +
            '<h3 class="note-section-title">Частые ошибки и ловушки</h3>' +
          '</div>' +
          '<div class="mistakes-grid">' +
            notes.mistakes.map(function (m) {
              return (
                '<div class="mistake-box">' +
                  '<h4 class="mistake-title">' + escapeHtml(m.title) + '</h4>' +
                  '<p class="mistake-text">' + formatRichText(m.text) + '</p>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</section>'
      : '';

    var extrasSection = extCount
      ? '<section id="note-sec-extras" class="note-section">' +
          '<div class="note-section-head">' +
            '<h3 class="note-section-title">Важные дополнения к уроку</h3>' +
          '</div>' +
          '<div class="extras-stack">' +
            notes.extras.map(function (ex) {
              return (
                '<div class="extra-box">' +
                  '<h4 class="extra-title">' + escapeHtml(ex.title) + '</h4>' +
                  '<p class="extra-text">' + formatRichText(ex.text) + '</p>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</section>'
      : '';

    return navHtml + theorySection + examplesSection + mistakesSection + extrasSection;
  }

  function openLessonModal(lessonId, updateHash) {
    var lesson = P.LESSONS.find(function (l) {
      return l.id === lessonId;
    });
    if (!lesson) return;

    closeTagsModal();
    closeArticleModal(false);
    closeLegalModal();
    P.state.activeLessonId = lesson.id;

    if (updateHash) {
      history.replaceState(null, '', '#lesson/' + lesson.id);
    }

    document.getElementById('lessonModalBadge').textContent = lesson.category + ' · #' + lesson.num;
    document.getElementById('lessonModalNotesFlag').classList.toggle('is-hidden', !lesson.notes);
    document.getElementById('lessonModalTags').innerHTML = (lesson.tags || []).map(function (t) {
      return '<span class="tag">' + escapeHtml(t) + '</span>';
    }).join('');
    document.getElementById('lessonModalTitle').textContent = lesson.title;

    var body = document.getElementById('lessonModalBody');
    body.scrollTop = 0;

    var videoBlock =
      '<div class="video-bar">' +
        '<div class="video-bar-top">' +
          '<div>' +
            '<h3 class="video-bar-title">Смотреть видеоурок</h3>' +
            '<p class="video-bar-desc">Видео откроется в новой вкладке, а конспект и примеры останутся под рукой.</p>' +
          '</div>' +
          '<div class="video-bar-actions">' +
            '<a href="' + escapeHtml(lesson.vk) + '" target="_blank" rel="noopener noreferrer" class="btn pri">' + ICONS.vk + 'VK Видео</a>' +
            '<a href="' + escapeHtml(lesson.yt) + '" target="_blank" rel="noopener noreferrer" class="btn">' + ICONS.yt + 'YouTube</a>' +
          '</div>' +
        '</div>' +
        '<div class="video-bar-foot">' +
          '<button type="button" id="modalInlineDoneBtn"></button>' +
          '<button type="button" id="modalCardCopyLinkBtn" class="btn-inline-link">Копировать прямую ссылку</button>' +
        '</div>' +
      '</div>';

    var detailsBlock = '';
    if (lesson.notes) {
      detailsBlock = renderNotesHtml(lesson.notes);
    } else {
      detailsBlock =
        '<section class="note-section">' +
          '<div class="note-section-head">' +
            '<h3 class="note-section-title">Что разбирается в уроке</h3>' +
          '</div>' +
          '<ul class="note-list">' +
            (lesson.summary || []).map(function (point) {
              return '<li><span class="note-bullet">–</span><span>' + escapeHtml(point) + '</span></li>';
            }).join('') +
          '</ul>' +
          (lesson.code
            ? '<div class="code-block">' +
                '<div class="code-block-head">' +
                  '<span class="mark">' + escapeHtml(lesson.codeLang || 'CODE') + '</span>' +
                  '<button type="button" id="copyLessonCodeBtn" class="btn">Копировать</button>' +
                '</div>' +
                '<pre class="code-pre code-scroll"><code>' + escapeHtml(lesson.code) + '</code></pre>' +
              '</div>'
            : '') +
        '</section>';
    }

    body.innerHTML = videoBlock + detailsBlock;
    updateLessonDoneButton(lesson.id);
    updateLessonNavButtons(lesson.id);

    var inlineDoneBtn = document.getElementById('modalInlineDoneBtn');
    if (inlineDoneBtn) {
      inlineDoneBtn.addEventListener('click', function () {
        P.store.toggleLessonDone(lesson.id);
      });
    }

    var cardCopyBtn = document.getElementById('modalCardCopyLinkBtn');
    if (cardCopyBtn) {
      cardCopyBtn.addEventListener('click', function () {
        var url = window.location.origin + window.location.pathname + '#lesson/' + lesson.id;
        copyText(url, 'Ссылка на урок скопирована');
      });
    }

    body.querySelectorAll('[data-scroll-sec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = document.getElementById(btn.getAttribute('data-scroll-sec'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    body.querySelectorAll('[data-copy-example]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-copy-example'));
        if (lesson.notes && lesson.notes.examples && lesson.notes.examples[idx]) {
          copyText(lesson.notes.examples[idx].code, 'SQL-пример скопирован');
        }
      });
    });

    var copyCodeBtn = document.getElementById('copyLessonCodeBtn');
    if (copyCodeBtn) {
      copyCodeBtn.addEventListener('click', function () {
        copyText(lesson.code, 'Код урока скопирован');
      });
    }

    document.getElementById('lessonModal').classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeLessonModal(restoreHash) {
    var modal = document.getElementById('lessonModal');
    if (modal.classList.contains('is-hidden')) return;
    modal.classList.add('is-hidden');
    document.getElementById('lessonModalBody').innerHTML = '';
    P.state.activeLessonId = null;
    document.body.style.overflow = '';
    if (restoreHash) {
      history.replaceState(null, '', '#' + P.state.activeTab);
    }
  }

  /* ---------------- ARTICLE MODAL ---------------- */
  function openArticleModal(articleId, updateHash) {
    var article = P.ARTICLES.find(function (a) {
      return a.id === articleId;
    });
    if (!article) return;

    closeTagsModal();
    closeLessonModal(false);
    closeLegalModal();
    P.state.activeArticleId = article.id;

    if (updateHash) {
      history.replaceState(null, '', '#article/' + article.id);
    }

    document.getElementById('articleModalCategory').textContent = article.category;
    document.getElementById('articleModalReadTime').textContent = '· ' + article.readTime;
    document.getElementById('articleModalTitle').textContent = article.title;

    var body = document.getElementById('articleModalBody');
    body.scrollTop = 0;
    body.innerHTML = article.blocks.map(function (block, idx) {
      if (block.type === 'heading') {
        return '<h3>' + escapeHtml(block.text) + '</h3>';
      }
      if (block.type === 'paragraph') {
        return '<p>' + formatRichText(block.text) + '</p>';
      }
      if (block.type === 'list') {
        return (
          '<ul class="note-list">' +
          (block.items || []).map(function (item) {
            return '<li><span class="note-bullet">–</span><span>' + formatRichText(item) + '</span></li>';
          }).join('') +
          '</ul>'
        );
      }
      if (block.type === 'code') {
        return (
          '<div class="code-block">' +
            '<div class="code-block-head">' +
              '<span class="mark">' + escapeHtml(block.lang || 'CODE') + '</span>' +
              '<button type="button" data-copy-article-code="' + idx + '" class="btn">Копировать</button>' +
            '</div>' +
            '<pre class="code-pre code-scroll"><code>' + escapeHtml(block.code) + '</code></pre>' +
          '</div>'
        );
      }
      return '';
    }).join('');

    body.querySelectorAll('[data-copy-article-code]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = Number(btn.getAttribute('data-copy-article-code'));
        if (article.blocks[i]) {
          copyText(article.blocks[i].code, 'Код из статьи скопирован');
        }
      });
    });

    document.getElementById('articleModal').classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeArticleModal(restoreHash) {
    var modal = document.getElementById('articleModal');
    if (modal.classList.contains('is-hidden')) return;
    modal.classList.add('is-hidden');
    P.state.activeArticleId = null;
    document.body.style.overflow = '';
    if (restoreHash) {
      history.replaceState(null, '', '#' + P.state.activeTab);
    }
  }

  /* ---------------- LEGAL MODAL ---------------- */
  function openLegalModal() {
    closeTagsModal();
    closeLessonModal(false);
    closeArticleModal(false);
    var body = document.getElementById('legalModalBody');
    body.innerHTML = P.LEGAL_BLOCKS.map(function (b) {
      if (b.type === 'heading') return '<h3>' + escapeHtml(b.text) + '</h3>';
      return '<p>' + formatRichText(b.text) + '</p>';
    }).join('');
    document.getElementById('legalModal').classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeLegalModal() {
    var modal = document.getElementById('legalModal');
    if (modal.classList.contains('is-hidden')) return;
    modal.classList.add('is-hidden');
    document.body.style.overflow = '';
  }

  P.modals = {
    openTagsModal: openTagsModal,
    closeTagsModal: closeTagsModal,
    applyTagsModal: applyTagsModal,
    resetDraftTags: resetDraftTags,
    updateLessonDoneButton: updateLessonDoneButton,
    openLessonModal: openLessonModal,
    closeLessonModal: closeLessonModal,
    openArticleModal: openArticleModal,
    closeArticleModal: closeArticleModal,
    openLegalModal: openLegalModal,
    closeLegalModal: closeLegalModal
  };
})(window.PORTAL);
