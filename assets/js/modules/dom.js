/**
 * modules/dom.js
 * Tiny element builder. Content is always inserted as text nodes, never parsed as HTML.
 * Sibling elements are separated by a single whitespace text node, exactly as in hand-written HTML,
 * so label/value pairs stay separated when text is read without CSS.
 */

/**
 * @param {string} tag
 * @param {Object} [attrs]  - `class` sets className; false/null/undefined attributes are skipped
 * @param {...(Node|string|number|null|false|Array)} children
 * @returns {HTMLElement}
 */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else node.setAttribute(key, value === true ? '' : String(value));
  }

  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    if (child instanceof Element && node.lastChild instanceof Element) node.append(' ');
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }

  return node;
}
