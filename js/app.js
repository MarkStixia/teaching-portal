(function (P) {
  'use strict';

  function setActiveTab(tabId, updateHash) {
    var valid = P.TABS.some(function (t) {
      return t.id === tabId;
    });
    P.state.activeTab = valid ? tabId : 'all';
    P.state.visibleLimit = P.PAGE_SIZE || 6;
    if (updateHash) {
      history.replaceState(null, '', '#' + P.state.activeTab);
    }
    P.render.renderTabs();
    P.render.renderTagFilters();
    P.render.updateProgressAndWidget();
    P.render.renderContent();
  }

  function handleHashRoute() {
    var hash = window.location.hash.replace(/^#/, '');
    if (!hash) {
      P.modals.closeLessonModal(false);
      P.modals.closeArticleModal(false);
      setActiveTab('all', false);
      return;
    }

    if (hash.indexOf('lesson/') === 0) {
      var lessonId = hash.slice(7);
      var lesson = P.LESSONS.find(function (l) {
        return l.id === lessonId;
      });
      if (lesson) {
        setActiveTab(lesson.categoryId, false);
        P.modals.openLessonModal(lesson.id, false);
        return;
      }
    }

    if (hash.indexOf('article/') === 0) {
      var articleId = hash.slice(8);
      var article = P.ARTICLES.find(function (a) {
        return a.id === articleId;
      });
      if (article) {
        setActiveTab('articles', false);
        P.modals.openArticleModal(article.id, false);
        return;
      }
    }

    P.modals.closeLessonModal(false);
    P.modals.closeArticleModal(false);
    setActiveTab(hash, false);
  }

  function init() {
    document.getElementById('currentYear').textContent = String(new Date().getFullYear());
    P.store.updateThemeUI();

    // Theme segmented buttons
    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        P.store.setTheme(btn.getAttribute('data-theme-set'));
      });
    });

    // Search
    var searchInput = document.getElementById('searchInput');
    var clearSearchBtn = document.getElementById('clearSearchBtn');
    var searchKbdHint = document.getElementById('searchKbdHint');

    searchInput.addEventListener('input', function (e) {
      P.state.searchQuery = e.target.value;
      P.state.visibleLimit = P.PAGE_SIZE || 6;
      var hasVal = Boolean(P.state.searchQuery);
      clearSearchBtn.classList.toggle('is-hidden', !hasVal);
      searchKbdHint.classList.toggle('is-hidden', hasVal);
      P.render.renderContent();
    });

    clearSearchBtn.addEventListener('click', function () {
      P.state.searchQuery = '';
      P.state.visibleLimit = P.PAGE_SIZE || 6;
      searchInput.value = '';
      clearSearchBtn.classList.add('is-hidden');
      searchKbdHint.classList.remove('is-hidden');
      P.render.renderContent();
      searchInput.focus();
    });

    // Hide completed toggle
    document.getElementById('hideCompletedToggle').addEventListener('change', function (e) {
      P.state.hideCompleted = e.target.checked;
      P.state.visibleLimit = P.PAGE_SIZE || 6;
      P.render.renderContent();
    });

    // View mode switch (Grid / List)
    document.querySelectorAll('[data-view-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        P.state.viewMode = btn.getAttribute('data-view-mode');
        P.store.saveViewMode();
        P.render.renderTagFilters();
        P.render.renderContent();
      });
    });

    // Reset progress with confirmation
    var resetBtn = document.getElementById('resetProgressBtn');
    var resetConfirm = false;
    var resetTimer = null;
    resetBtn.addEventListener('click', function () {
      if (!resetConfirm) {
        resetConfirm = true;
        resetBtn.textContent = 'Точно сбросить?';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          resetConfirm = false;
          resetBtn.textContent = 'Сбросить';
        }, 3000);
        return;
      }
      resetConfirm = false;
      resetBtn.textContent = 'Сбросить';
      P.state.completedIds.clear();
      P.store.saveCompleted();
      P.render.updateProgressAndWidget();
      P.render.renderContent();
      P.utils.showToast('Прогресс обучения сброшен');
    });

    // Tags modal events
    document.getElementById('closeTagsModalBtn').addEventListener('click', P.modals.closeTagsModal);
    document.getElementById('tagsModal').addEventListener('click', function (e) {
      if (e.target.id === 'tagsModal') P.modals.closeTagsModal();
    });
    document.getElementById('tagsModalResetBtn').addEventListener('click', P.modals.resetDraftTags);
    document.getElementById('tagsModalApplyBtn').addEventListener('click', P.modals.applyTagsModal);

    // Lesson modal events
    document.getElementById('closeLessonModalBtn').addEventListener('click', function () {
      P.modals.closeLessonModal(true);
    });
    document.getElementById('lessonModal').addEventListener('click', function (e) {
      if (e.target.id === 'lessonModal') P.modals.closeLessonModal(true);
    });
    document.getElementById('modalShareLessonBtn').addEventListener('click', function () {
      if (!P.state.activeLessonId) return;
      var url = window.location.origin + window.location.pathname + '#lesson/' + P.state.activeLessonId;
      P.utils.copyText(url, 'Ссылка на урок скопирована');
    });
    document.getElementById('modalPrevLessonBtn').addEventListener('click', function (e) {
      var id = e.currentTarget.dataset.targetId;
      if (id) P.modals.openLessonModal(id, true);
    });
    document.getElementById('modalNextLessonBtn').addEventListener('click', function (e) {
      var id = e.currentTarget.dataset.targetId;
      if (id) P.modals.openLessonModal(id, true);
    });

    // Article modal events
    document.getElementById('closeArticleModalBtn').addEventListener('click', function () {
      P.modals.closeArticleModal(true);
    });
    document.getElementById('articleModal').addEventListener('click', function (e) {
      if (e.target.id === 'articleModal') P.modals.closeArticleModal(true);
    });
    document.getElementById('modalShareArticleBtn').addEventListener('click', function () {
      if (!P.state.activeArticleId) return;
      var url = window.location.origin + window.location.pathname + '#article/' + P.state.activeArticleId;
      P.utils.copyText(url, 'Ссылка на статью скопирована');
    });

    // Legal modal events
    document.getElementById('openLegalBtn').addEventListener('click', P.modals.openLegalModal);
    document.getElementById('closeLegalModalBtn').addEventListener('click', P.modals.closeLegalModal);
    document.getElementById('legalModal').addEventListener('click', function (e) {
      if (e.target.id === 'legalModal') P.modals.closeLegalModal();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        P.modals.closeTagsModal();
        P.modals.closeLessonModal(true);
        P.modals.closeArticleModal(true);
        P.modals.closeLegalModal();
        return;
      }
      var tag = document.activeElement ? document.activeElement.tagName : '';
      var isTyping = tag === 'INPUT' || tag === 'TEXTAREA';
      if ((e.key === '/' && !isTyping) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    });

    window.addEventListener('hashchange', handleHashRoute);
    handleHashRoute();
  }

  P.app = {
    setActiveTab: setActiveTab
  };

  document.addEventListener('DOMContentLoaded', init);
})(window.PORTAL);
