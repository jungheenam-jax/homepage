/* 페이지 전환 때 글 제목을 다음 페이지로 이어 붙이기 (Chrome·Edge·Safari 18.2+).
   목록에서 누른 제목이 글 보기 페이지의 큰 제목으로 옮겨 가고, 목록으로 돌아갈 때는 반대로 갑니다.
   지원하지 않는 브라우저에서는 아무 일도 하지 않습니다. <head>에서 불러야 합니다. */
(function () {
  if (!('onpagereveal' in window)) return;
  var KEY = 'vt-post', NAME = 'post-title';

  function postId(url) {
    try { var u = new URL(url, location.href); return /post\.html$/.test(u.pathname) ? u.searchParams.get('id') : null; } catch (e) { return null; }
  }
  function titleOnThisPage(id) {
    if (!id) return null;
    if (postId(location.href) === id) return document.querySelector('[data-title]');
    var links = document.querySelectorAll('a[href^="post.html"]');
    for (var i = 0; i < links.length; i++) {
      if (postId(links[i].href) !== id) continue;
      var art = links[i].closest('article');
      var h = links[i].querySelector('h3') || (art && art.querySelector('h3'));
      if (h) return h;
    }
    return null;
  }
  function clear() { document.querySelectorAll('[style*="view-transition-name"]').forEach(function (el) { el.style.viewTransitionName = ''; }); }

  window.addEventListener('pageswap', function (e) {
    if (!e.viewTransition || !e.activation || !e.activation.entry) return;
    var id = postId(e.activation.entry.url) || postId(location.href);
    var el = titleOnThisPage(id);
    try { sessionStorage.setItem(KEY, el ? id : ''); } catch (err) {}
    if (el) el.style.viewTransitionName = NAME;
  });

  window.addEventListener('pagereveal', function (e) {
    clear();
    if (!e.viewTransition) return;
    var id = null;
    try { id = sessionStorage.getItem(KEY); } catch (err) {}
    var el = titleOnThisPage(id);
    if (!el) return;
    el.style.viewTransitionName = NAME;
    e.viewTransition.finished.finally(clear);
  });
})();
