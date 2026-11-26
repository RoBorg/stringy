import hljs from 'highlight.js';
import { copy } from '../helpers';

const JSON_VALUE_SELECTOR = '.hljs-string, .hljs-number, .hljs-literal';
const COPIED_CLASS = 'json-value-copied';

// Returns the raw value of a highlighted JSON token, e.g. the unescaped
// contents of a string (no quotes) or the literal text of a number.
export function rawJsonValue (el) {
  const text = el.textContent;

  if (el.classList.contains('hljs-string')) {
    try {
      return JSON.parse(text);
    } catch {
      return text.replace(/^"|"$/g, '');
    }
  }

  return text;
}

function onJsonClick (event) {
  const valueEl = event.target.closest?.(JSON_VALUE_SELECTOR);

  if (!valueEl || !event.currentTarget.contains(valueEl)) {
    return;
  }

  copy(rawJsonValue(valueEl));

  valueEl.classList.add(COPIED_CLASS);
  setTimeout(() => valueEl.classList.remove(COPIED_CLASS), 600);
}

function apply (el, binding) {
  const code = el.querySelector('code') || el;
  const language = (code.className || 'plaintext').trim();
  const { value } = hljs.highlight(binding.value || '', { language, ignoreIllegals: true });

  code.innerHTML = value;

  if (language === 'json') {
    code.querySelectorAll(JSON_VALUE_SELECTOR).forEach(valueEl => {
      valueEl.classList.add('json-value');
      valueEl.title = 'Click to copy';
    });

    if (!code._jsonCopyBound) {
      code.addEventListener('click', onJsonClick);
      code._jsonCopyBound = true;
    }
  }
}

export default {
  beforeMount: apply,
  updated: apply
};
