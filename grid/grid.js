// Review tool for the grid preview: a button (or the G key) shows and hides the 12 columns
(() => {
  const v = document.createElement('div'), b = document.createElement('button');
  v.className = 'gridview'; v.setAttribute('aria-hidden', 'true');
  v.innerHTML = '<div class="wrap">' + '<i></i>'.repeat(12) + '</div>';
  b.className = 'gridbtn'; b.type = 'button';
  let on = true; try { on = localStorage.getItem('dq-grid') !== 'off'; } catch (e) {}
  const set = s => { on = s; v.classList.toggle('off', !on); b.textContent = on ? 'Hide grid' : 'Show grid'; try { localStorage.setItem('dq-grid', on ? 'on' : 'off'); } catch (e) {} };
  b.onclick = () => set(!on);
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'g' && !e.metaKey && !e.ctrlKey && !e.altKey) set(!on); });
  document.body.append(v, b); set(on);
})();
