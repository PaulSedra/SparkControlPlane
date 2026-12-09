import { createLowlight } from 'lowlight';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import type { Element, Root, Text } from 'hast';
import type { PipelineSourceFile } from '../../../shared/pipelineRegistryTypes.ts';

const highlighter = createLowlight({ python, sql });

/** A source fragment with syntax classes, rendered as escaped React text. */
export interface SourceToken {
    text: string;
    start: number;
    className: string;
}

/** Highlights the complete file before splitting lines to retain multiline syntax. */
export function highlightSourceLines(
    content: string,
    language: PipelineSourceFile['language'],
): SourceToken[][] {
    const normalized = content.replaceAll('\r\n', '\n');
    const tree: Root = language === 'text'
        ? { type: 'root', children: [{ type: 'text', value: normalized }] }
        : highlighter.highlight(language, normalized);
    const lines: SourceToken[][] = [[]];
    appendTokens(tree, '', lines);
    return lines;
}

function appendTokens(node: Root | Element | Text, className: string, lines: SourceToken[][]): void {
    if (node.type === 'text') {
        node.value.split('\n').forEach((text, index) => {
            if (index > 0) lines.push([]);
            if (text) {
                const line = lines.at(-1)!;
                const previous = line.at(-1);
                const start = (previous?.start ?? 0) + (previous?.text.length ?? 0);
                line.push({ text, start, className });
            }
        });
        return;
    }
    const classes = node.type === 'element'
        ? [className, ...(node.properties.className as string[] ?? [])].filter(Boolean).join(' ')
        : className;
    for (const child of node.children) {
        if (child.type === 'element' || child.type === 'text') appendTokens(child, classes, lines);
    }
}
