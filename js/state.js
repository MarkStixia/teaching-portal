(function (P) {
  'use strict';

  var STORAGE = P.STORAGE;

  function loadViewMode() {
    try {
      var v = localStorage.getItem(STORAGE.VIEW_KEY);
      return v === 'grid' ? 'grid' : 'list';
    } catch (e) {
      return 'list';
    }
  }

  function loadCompleted() {
    try {
      var raw = localStorage.getItem(STORAGE.DONE_KEY) || localStorage.getItem(STORAGE.LEGACY_DONE_KEY);
      if (!raw) return new Set();
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? new Set(arr) : new Set();
    } catch (e) {
      return new Set();
    }
  }

  var state = {
    activeTab: 'all',
    viewMode: loadViewMode(),
    hideCompleted: false,
    selectedTags: new Set(),
    draftTags: new Set(),
    searchQuery: '',
    visibleLimit: P.PAGE_SIZE || 6,
    completedIds: loadCompleted(),
    openTipId: P.TIPS[0] ? P.TIPS[0].id : null,
    activeLessonId: null,
    activeArticleId: null
  };

  function saveCompleted() {
    try {
      localStorage.setItem(STORAGE.DONE_KEY, JSON.stringify(Array.from(state.completedIds)));
    } catch (e) {}
  }

  function saveViewMode() {
    try {
      localStorage.setItem(STORAGE.VIEW_KEY, state.viewMode);
    } catch (e) {}
  }

  function updateThemeUI() {
    var current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      var active = btn.getAttribute('data-theme-set') === current;
      btn.classList.toggle('on', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function setTheme(theme) {
    var next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(STORAGE.THEME_KEY, next);
    } catch (e) {}
    updateThemeUI();
  }

  function getLessonsForTab(tabId) {
    if (tabId === 'db' || tabId === 'demo2024' || tabId === 'demo2026') {
      return P.LESSONS.filter(function (l) {
        return l.categoryId === tabId;
      });
    }
    return P.LESSONS;
  }

  function getAllTagsForTab(tabId) {
    var scope = getLessonsForTab(tabId);
    var tags = [];
    scope.forEach(function (l) {
      (l.tags || []).forEach(function (t) {
        if (tags.indexOf(t) === -1) tags.push(t);
      });
    });
    return tags;
  }

  function getTabCount(tabId) {
    if (tabId === 'all') return P.LESSONS.length;
    if (tabId === 'articles') return P.ARTICLES.length;
    if (tabId === 'tips') return P.TIPS.length;
    return P.LESSONS.filter(function (l) {
      return l.categoryId === tabId;
    }).length;
  }

  function filterLessons(tabId, tagsSet, hideCompleted, query) {
    var q = (query || '').trim().toLowerCase();
    var selectedArr = Array.from(tagsSet || []);
    return getLessonsForTab(tabId).filter(function (l) {
      if (hideCompleted && state.completedIds.has(l.id)) return false;
      if (selectedArr.length > 0) {
        var lessonTags = l.tags || [];
        var matchesAll = selectedArr.every(function (t) {
          return lessonTags.indexOf(t) !== -1;
        });
        if (!matchesAll) return false;
      }
      if (q && P.utils.getLessonSearchText(l).indexOf(q) === -1) return false;
      return true;
    });
  }

  function toggleLessonDone(lessonId) {
    if (state.completedIds.has(lessonId)) {
      state.completedIds.delete(lessonId);
    } else {
      state.completedIds.add(lessonId);
    }
    saveCompleted();
    P.render.updateProgressAndWidget();
    P.render.renderContent();
    if (state.activeLessonId === lessonId) {
      P.modals.updateLessonDoneButton(lessonId);
    }
  }

  P.state = state;
  P.store = {
    saveCompleted: saveCompleted,
    saveViewMode: saveViewMode,
    updateThemeUI: updateThemeUI,
    setTheme: setTheme,
    getLessonsForTab: getLessonsForTab,
    getAllTagsForTab: getAllTagsForTab,
    getTabCount: getTabCount,
    filterLessons: filterLessons,
    toggleLessonDone: toggleLessonDone
  };
})(window.PORTAL);
