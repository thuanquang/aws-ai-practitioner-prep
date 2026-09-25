import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import RichText from '../src/components/RichText';

const render = (children: string, inline = false) => renderToStaticMarkup(createElement(RichText, { children, inline }));

test('rich text renders authored lists, tables, code and line breaks without flattening', () => {
  const html = render('### Storage\n\n- **Immediate** access\n- Low cost\n\n| Class | Time |\n| --- | --- |\n| Standard | Milliseconds |\n\n```js\nconst x = 1;\n```\n\nFirst reason\nSecond reason');
  assert.match(html, /<h3>Storage<\/h3>/);
  assert.match(html, /<ul>/);
  assert.match(html, /<strong>Immediate<\/strong>/);
  assert.match(html, /<table>/);
  assert.match(html, /<pre><code class="language-js">/);
  assert.match(html, /First reason<br\/>\nSecond reason/);
});

test('math is typeset with accessible MathML while single-dollar prices stay literal', () => {
  const html = render('Cost: $25 for storage and $70 for requests.\n\n$$\nF_1=\\frac{2PR}{P+R}\n$$');
  assert.match(html, /\$25 for storage and \$70/);
  assert.match(html, /class="katex/);
  assert.match(html, /<math/);
  assert.match(render('Score $$x^2$$', true), /class="katex/);
});

test('untrusted text cannot inject HTML, scripts, dangerous links or remote images', () => {
  const html = render('<script>alert(1)</script>\n\n[bad](javascript:alert)\n\n![tracker](https://example.com/pixel.png)\n\n$$\\href{javascript:alert(1)}{click}$$');
  assert.doesNotMatch(html, /<script|<img|href="javascript:|onclick=/i);
  const inline = render('**Choice** [link](https://example.com)', true);
  assert.match(inline, /<strong>Choice/);
  assert.doesNotMatch(inline, /<p>|<a /);
  assert.doesNotMatch(render('- [ ] Choose this', true), /<input/);
});

test('literal prompt delimiters remain visible as text', () => {
  const html = render('Use sections such as <instructions>, <policy>, and <reviews>.', true);
  assert.match(html, /&lt;instructions&gt;, &lt;policy&gt;, and &lt;reviews&gt;/);
  assert.doesNotMatch(html, /<instructions>|<policy>|<reviews>/);
});
