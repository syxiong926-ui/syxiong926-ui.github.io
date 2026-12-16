(() => {
  const picker = document.querySelector('.ops-picker');
  const personal = document.querySelector('.chapters');
  const atomm = document.querySelector('#atomm-creator-ops nav');

  function tabs(bar, getPanel, onChange) {
    const buttons = Array.from(bar.children);
    const panels = buttons.map(getPanel);
    let current = 0;
    function show(index) {
      current = index;
      buttons.forEach((button, i) => {
        button.tabIndex = i === index ? 0 : -1;
        button.setAttribute('aria-selected', String(i === index));
        panels[i].hidden = i !== index;
      });
    }
    bar.setAttribute('role', 'tablist');
    buttons.forEach((button, index) => {
      const panel = panels[index];
      button.id = panel.id + '-tab';
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', button.id);
      if (bar !== picker) panel.tabIndex = 0;
      button.addEventListener('click', event => {
        event.preventDefault();
        show(index);
        onChange(index, panel.id);
      });
      button.addEventListener('keydown', event => {
        const n = buttons.length;
        const next = {ArrowLeft:(index+n-1)%n, ArrowRight:(index+1)%n, Home:0, End:n-1}[event.key];
        if (next == null) return;
        event.preventDefault();
        buttons[next].focus();
        buttons[next].click();
      });
    });
    show(0);
    return {show, ids:panels.map(p=>p.id), selected:()=>panels[current].id};
  }
  function updateHash(id) {
    history.replaceState(null, '', '#' + id);
  }
  const groups = [
    tabs(personal, link => document.querySelector(link.hash), (_,id)=>updateHash(id)),
    tabs(atomm, button => document.getElementById('atomm-' + button.dataset.key), (_,id)=>updateHash(id))
  ];
  const accounts = tabs(picker, b => document.getElementById(b.getAttribute('aria-controls')), index => {
    updateHash(groups[index].selected());
  });
  function restore() {
    const id = location.hash.slice(1);
    const index = id === 'atomm' || id === 'atomm-creator-ops' || groups[1].ids.includes(id) ? 1 : 0;
    accounts.show(index);
    groups[index].show(Math.max(0,groups[index].ids.indexOf(id)));
  }
  restore();
  window.addEventListener('hashchange', restore);
})();
