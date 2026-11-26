import { describe, it, expect, vi, beforeEach } from 'vitest';
import highlightjs from '../highlightjs';

function render (value, language = 'json') {
  const pre = document.createElement('pre');
  pre.innerHTML = `<code class="${language}"></code>`;
  highlightjs.beforeMount(pre, { value });

  return pre;
}

function clickValue (pre, text) {
  const el = [...pre.querySelectorAll('.json-value')].find(e => e.textContent === text);
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

describe('highlightjs directive', () => {
  let writeText;

  beforeEach(() => {
    writeText = vi.fn().mockResolvedValue();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  const json = JSON.stringify({ a: 'x"y\\né', b: [1, -2.5, true, null], c: '' }, null, 2);

  it('marks JSON values (but not keys) as copyable', () => {
    const pre = render(json);
    const values = [...pre.querySelectorAll('.json-value')].map(e => e.textContent);

    expect(values).toEqual(['"x\\"y\\\\né"', '1', '-2.5', 'true', 'null', '""']);
    expect(pre.querySelector('.hljs-attr').classList.contains('json-value')).toBe(false);
  });

  it('copies unescaped string values without quotes', () => {
    clickValue(render(json), '"x\\"y\\\\né"');
    expect(writeText).toHaveBeenCalledWith('x"y\\né');
  });

  it('copies empty strings', () => {
    clickValue(render(json), '""');
    expect(writeText).toHaveBeenCalledWith('');
  });

  it('copies numbers and literals as written', () => {
    const pre = render(json);
    clickValue(pre, '-2.5');
    clickValue(pre, 'true');
    clickValue(pre, 'null');

    expect(writeText.mock.calls).toEqual([['-2.5'], ['true'], ['null']]);
  });

  it('does not copy when clicking keys or punctuation', () => {
    const pre = render(json);
    pre.querySelector('.hljs-attr').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    pre.querySelector('.hljs-punctuation').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(writeText).not.toHaveBeenCalled();
  });

  it('copies once per click after re-rendering', () => {
    const pre = render(json);
    highlightjs.updated(pre, { value: '{"z":5}' });
    clickValue(pre, '5');

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith('5');
  });

  it('leaves non-JSON languages alone', () => {
    const pre = render('SELECT 1', 'sql');
    expect(pre.querySelector('.json-value')).toBeNull();
  });
});
