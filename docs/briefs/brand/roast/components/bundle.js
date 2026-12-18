/* @ds-bundle: {"format":4,"namespace":"Roast","components":[{"name":"Button"},{"name":"Badge"},{"name":"Alert"},{"name":"Input"},{"name":"Card"},{"name":"Table"},{"name":"List"}]} */
(function () {
  var React = window.React, h = React.createElement;
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }
  function omit(p, keys) { var o = {}; for (var k in p) { if (keys.indexOf(k) < 0) o[k] = p[k]; } return o; }

  /* Small inline icons, drawn in currentColor. */
  var ICONS = {
    success: 'M5 12.5l4.5 4.5L19 7.5',
    warning: 'M12 4l9 16H3zM12 10v4M12 17v.5',
    danger: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18zM9 9l6 6M15 9l-6 6',
    info: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18zM12 11v6M12 7.5v.5',
    check: 'M5 12.5l4.5 4.5L19 7.5'
  };
  function Icon(name, size) {
    return h('svg', { className: 'rs-icon', width: size || 18, height: size || 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false' }, h('path', { d: ICONS[name] }));
  }

  function Button(p) {
    var variant = p.variant || 'secondary', size = p.size || 'md';
    var rest = omit(p, ['variant', 'size', 'className', 'children', 'icon']);
    return h('button', Object.assign({ type: 'button' }, rest, { className: cx('rs-btn', 'rs-btn--' + variant, 'rs-btn--' + size, p.className) }),
      p.icon ? h('span', { className: 'rs-btn__icon', 'aria-hidden': 'true' }, p.icon) : null,
      h('span', { className: 'rs-btn__label' }, p.children));
  }

  function Badge(p) {
    var tone = p.tone || 'neutral';
    return h('span', { className: cx('rs-badge', 'rs-badge--' + tone, p.className) }, p.children);
  }

  function Alert(p) {
    var tone = p.tone || 'info';
    return h('div', { className: cx('rs-alert', 'rs-alert--' + tone, p.className), role: tone === 'danger' ? 'alert' : 'status' },
      h('span', { className: 'rs-alert__icon' }, Icon(tone, 20)),
      h('div', { className: 'rs-alert__body' },
        p.title ? h('p', { className: 'rs-alert__title' }, p.title) : null,
        p.children ? h('div', { className: 'rs-alert__text' }, p.children) : null),
      p.action ? h('div', { className: 'rs-alert__action' }, p.action) : null);
  }

  function Input(p) {
    var auto = React.useId();
    var id = p.id || auto, hintId = id + '-hint';
    var rest = omit(p, ['label', 'hint', 'error', 'className', 'id']);
    var describe = (p.error || p.hint) ? hintId : undefined;
    return h('div', { className: cx('rs-field', p.error && 'rs-field--error', p.className) },
      h('label', { className: 'rs-field__label', htmlFor: id }, p.label),
      h('input', Object.assign({ id: id, className: 'rs-input', 'aria-invalid': p.error ? 'true' : undefined, 'aria-describedby': describe }, rest)),
      p.error ? h('p', { id: hintId, className: 'rs-field__error' }, Icon('danger', 16), h('span', null, p.error))
        : p.hint ? h('p', { id: hintId, className: 'rs-field__hint' }, p.hint) : null);
  }

  function Card(p) {
    return h('article', { className: cx('rs-card', p.className) },
      p.eyebrow ? h('div', { className: 'rs-card__eyebrow' }, p.eyebrow) : null,
      h('h3', { className: 'rs-card__title' }, p.title),
      p.meta ? h('p', { className: 'rs-card__meta' }, p.meta) : null,
      p.children ? h('div', { className: 'rs-card__body' }, p.children) : null,
      p.footer ? h('div', { className: 'rs-card__footer' }, p.footer) : null);
  }

  /* Selected rows hold no links: any <a> or element with href inside a
     selected row is rendered as plain text, with one console warning. */
  var warned = false;
  function isLink(n) { return React.isValidElement(n) && (n.type === 'a' || (n.props && n.props.href != null)); }
  function stripLinks(node) {
    if (Array.isArray(node)) return node.map(stripLinks);
    if (!React.isValidElement(node)) return node;
    if (isLink(node)) {
      if (!warned && window.console) { warned = true; console.warn('[Roast] A selected row cannot contain links. The link was shown as plain text; move the action to a toolbar or detail view.'); }
      return h('span', { className: 'rs-unlinked' }, stripLinks(node.props.children));
    }
    if (node.props && node.props.children != null) return React.cloneElement(node, null, stripLinks(node.props.children));
    return node;
  }
  function selectKeys(e, fn) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }

  function Table(p) {
    var cols = p.columns || [], rows = p.rows || [];
    return h('div', { className: cx('rs-table-wrap', p.className) },
      h('table', { className: 'rs-table', role: p.onSelect ? 'grid' : undefined, 'aria-label': p.label },
        h('thead', null, h('tr', null, cols.map(function (c) {
          return h('th', { key: c.key, scope: 'col', className: c.align === 'end' ? 'rs-num' : undefined }, c.label);
        }))),
        h('tbody', null, rows.map(function (r) {
          var sel = r.id === p.selectedId;
          var pick = function () { if (p.onSelect) p.onSelect(r.id); };
          return h('tr', { key: r.id, className: sel ? 'is-selected' : undefined, 'aria-selected': p.onSelect ? String(sel) : undefined,
              tabIndex: p.onSelect ? 0 : undefined, onClick: p.onSelect ? pick : undefined, onKeyDown: p.onSelect ? function (e) { selectKeys(e, pick); } : undefined },
            cols.map(function (c, i) {
              var v = r.cells[c.key];
              return h('td', { key: c.key, className: c.align === 'end' ? 'rs-num' : undefined },
                i === 0 && p.onSelect ? h('span', { className: 'rs-check' }, sel ? Icon('check', 16) : null) : null,
                sel ? stripLinks(v) : v);
            }));
        }))));
  }

  function List(p) {
    var items = p.items || [];
    return h('ul', { className: cx('rs-list', p.className), role: p.onSelect ? 'listbox' : undefined, 'aria-label': p.label },
      items.map(function (it) {
        var sel = it.id === p.selectedId;
        var pick = function () { if (p.onSelect) p.onSelect(it.id); };
        return h('li', { key: it.id, className: cx('rs-list__row', sel && 'is-selected'), role: p.onSelect ? 'option' : undefined,
            'aria-selected': p.onSelect ? String(sel) : undefined, tabIndex: p.onSelect ? 0 : undefined,
            onClick: p.onSelect ? pick : undefined, onKeyDown: p.onSelect ? function (e) { selectKeys(e, pick); } : undefined },
          h('div', { className: 'rs-list__text' },
            h('span', { className: 'rs-list__title' }, sel ? stripLinks(it.title) : it.title),
            it.meta ? h('span', { className: 'rs-list__meta' }, sel ? stripLinks(it.meta) : it.meta) : null),
          it.trailing ? h('span', { className: 'rs-list__trailing' }, sel ? stripLinks(it.trailing) : it.trailing) : null,
          h('span', { className: 'rs-check' }, sel ? Icon('check', 18) : null));
      }));
  }

  window.Roast = Object.assign(window.Roast || {}, { Button: Button, Badge: Badge, Alert: Alert, Input: Input, Card: Card, Table: Table, List: List });
})();
