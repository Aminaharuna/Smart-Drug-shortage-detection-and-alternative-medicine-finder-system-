// Simple owner-area router: intercept sidebar link clicks and load pages into the main content
(function(){
  function isOwnerLink(a){
    if(!a || !a.getAttribute) return false;
    const href = a.getAttribute('href')||'';
    return href.endsWith('.html') && !href.startsWith('http') && !href.startsWith('#');
  }

  function findMain(doc){
    return doc.querySelector('.owner-content') || doc.querySelector('main') || null;
  }

  function loadPage(url, push){
    fetch(url).then(r=>{
      if(!r.ok) throw new Error('Network response was not ok');
      return r.text();
    }).then(text=>{
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'text/html');
      const newMain = findMain(doc);
      const curMain = document.querySelector('.owner-content');
      if(newMain && curMain){
        curMain.innerHTML = newMain.innerHTML;
        // update active link
        const sidebar = document.querySelector('.owner-sidebar');
        if(sidebar){
          const links = Array.from(sidebar.querySelectorAll('a'));
          links.forEach(l=>l.classList.toggle('active', l.getAttribute('href')===url));
        }
        // run any inline scripts from the newMain
        Array.from(newMain.querySelectorAll('script')).forEach(s=>{
          const newS = document.createElement('script');
          if(s.src) newS.src = s.src;
          else newS.textContent = s.textContent;
          document.body.appendChild(newS).parentNode.removeChild(newS);
        });
        if(push) history.pushState({url}, '', url);
      } else {
        // fallback: full navigation
        window.location.href = url;
      }
    }).catch(()=>{ window.location.href = url; });
  }

  document.addEventListener('click', function(e){
    const a = e.target.closest && e.target.closest('a');
    if(!a) return;
    if(!isOwnerLink(a)) return;
    // only handle owner-sidebar links or links inside owner-content
    const sidebar = document.querySelector('.owner-sidebar');
    if(!sidebar) return;
    if(!sidebar.contains(a) && !document.querySelector('.owner-content').contains(a)) return;

    e.preventDefault();
    const href = a.getAttribute('href');
    loadPage(href, true);
  }, true);

  window.addEventListener('popstate', function(e){
    if(e.state && e.state.url) loadPage(e.state.url, false);
  });

})();
