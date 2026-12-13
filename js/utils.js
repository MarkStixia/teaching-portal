(function (P) {
  'use strict';

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRichText(str) {
    var html = escapeHtml(str);
    var tokens = [];
    html = html.replace(/``([\s\S]+?)``/g, function (_, inner) {
      var idx = tokens.length;
      tokens.push('<code class="inline-code">' + inner.trim() + '</code>');
      return '%%CODE_' + idx + '%%';
    });
    html = html.replace(/`([^`]+?)`/g, function (_, inner) {
      var idx = tokens.length;
      tokens.push('<code class="inline-code">' + inner + '</code>');
      return '%%CODE_' + idx + '%%';
    });
    html = html.replace(/\*\*([^*]+?)\*\*/g, '<strong style="color:var(--ink);font-weight:600">$1</strong>');
    html = html.replace(/%%CODE_(\d+)%%/g, function (_, idx) {
      return tokens[Number(idx)];
    });
    return html;
  }

  var toastTimer = null;
  function showToast(msg) {
    var box = document.getElementById('toastContainer');
    var label = document.getElementById('toastMessage');
    if (!box || !label) return;
    label.textContent = msg;
    box.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      box.classList.remove('is-visible');
    }, 2400);
  }

  function copyText(text, message) {
    var msg = message || 'Скопировано в буфер обмена';
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(msg);
      }).catch(function () {
        fallbackCopy(text, msg);
      });
      return;
    }
    fallbackCopy(text, msg);
  }

  function fallbackCopy(text, msg) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(ok ? msg : 'Выделите и скопируйте текст вручную');
    } catch (e) {
      showToast('Выделите и скопируйте текст вручную');
    }
  }

  function getLessonSearchText(lesson) {
    var parts = [
      lesson.title,
      lesson.category,
      (lesson.tags || []).join(' '),
      (lesson.summary || []).join(' '),
      lesson.code || ''
    ];
    if (lesson.notes) {
      parts.push(lesson.notes.dbContext || '');
      (lesson.notes.theory || []).forEach(function (b) {
        if (b.text) parts.push(b.text);
        if (b.items) parts.push(b.items.join(' '));
        if (b.headers) parts.push(b.headers.join(' '));
        if (b.rows) {
          b.rows.forEach(function (r) {
            parts.push(r.join(' '));
          });
        }
      });
      (lesson.notes.examples || []).forEach(function (ex) {
        parts.push(ex.title || '', ex.code || '');
      });
      (lesson.notes.mistakes || []).forEach(function (m) {
        parts.push(m.title || '', m.text || '');
      });
      (lesson.notes.extras || []).forEach(function (ex) {
        parts.push(ex.title || '', ex.text || '');
      });
    }
    return parts.join(' ').toLowerCase();
  }

  /* Exact SVG icons from dbcode.ru mockup */
  var ICONS = {
    vk: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10 8.5v7l6-3.5z" fill="currentColor"/></svg>',
    yt: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9.2v5.6l5-2.8z" fill="currentColor"/></svg>'
  };

  P.utils = {
    escapeHtml: escapeHtml,
    formatRichText: formatRichText,
    showToast: showToast,
    copyText: copyText,
    getLessonSearchText: getLessonSearchText,
    ICONS: ICONS
  };
})(window.PORTAL);
