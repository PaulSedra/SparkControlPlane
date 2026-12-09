import assert from 'node:assert/strict';
import test from 'node:test';
import { highlightSourceLines } from '../../../../src/web/components/workspace/highlightSourceLines.ts';

test('Python multiline strings retain highlighting and exact whitespace on every line', () => {
    const content = 'def example():\r\n    return """first\r\n  <script>alert(1)</script>\r\nlast"""\r\n';
    const lines = highlightSourceLines(content, 'python');
    assert.equal(lines.map((line) => line.map((token) => token.text).join('')).join('\n'), content.replaceAll('\r\n', '\n'));
    assert.ok(lines[0].some((token) => token.text === 'def' && token.className.includes('hljs-keyword')));
    assert.ok(lines[2].every((token) => token.className.includes('hljs-string')));
    assert.deepEqual(lines.at(-1), []);
});

test('SQL comments span lines while keywords and strings receive distinct classes', () => {
    const lines = highlightSourceLines("/* first\nsecond */\nSELECT 'value', 42 FROM source", 'sql');
    assert.ok(lines[1].every((token) => token.className.includes('hljs-comment')));
    assert.ok(lines[2].some((token) => token.text === 'SELECT' && token.className.includes('hljs-keyword')));
    assert.ok(lines[2].some((token) => token.text === "'value'" && token.className.includes('hljs-string')));
});

test('plain text and empty files preserve content without syntax classes', () => {
    assert.deepEqual(highlightSourceLines('', 'text'), [[]]);
    assert.deepEqual(highlightSourceLines('<div>\n\ttext', 'text'), [
        [{ text: '<div>', start: 0, className: '' }],
        [{ text: '\ttext', start: 0, className: '' }],
    ]);
});
