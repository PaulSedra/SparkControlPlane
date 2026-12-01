/**
 * @fileoverview User-visible diagnostics coverage for the selected pipeline run.
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInThisContext } from 'node:vm';
import * as react from 'react';
import type { ComponentType } from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import type { PipelineRun } from '../../../../src/shared/pipelineRegistryTypes.ts';
import { ACTIVE_PIPELINE_RUN_STATUSES, RunStatus } from '../../../../src/shared/status/run.ts';
import ts from 'typescript';
import { QueryClient } from '@tanstack/react-query';
import { pipelineRunOutputSections } from '../../../../src/web/utils/pipelineRunPresentation.ts';

interface ConsoleQueryOptions {
    enabled: boolean;
    queryKey: readonly unknown[];
    queryFn: (context: { signal: AbortSignal }) => Promise<PipelineRun>;
    refetchInterval: (state: unknown) => number | false;
}

const runStatuses = [
    RunStatus.FAILED,
    RunStatus.CANCELED,
    RunStatus.TIMED_OUT,
    RunStatus.UNKNOWN,
    RunStatus.RUNNING,
    RunStatus.SUCCEEDED,
] as const;

test('console shows captured output for active and terminal runs', () => {
    const PipelineConsoleView = loadPipelineConsoleView();

    for (const status of runStatuses) {
        const run = {
            runId: `run-${status}`,
            status,
            stderr: 'WARNING: Using included pipeline code.',
            stdout: 'Progress: <table>\n  rows=1\n',
            terminalReason: 'Run completed.',
        } as PipelineRun;
        const markup = renderToStaticMarkup(
            react.createElement(PipelineConsoleView, { run }),
        );

        assert.equal(markup.includes('data-status-symbol'), false, status);
        assert.ok(markup.includes('Standard error'), status);
        assert.ok(markup.includes('aria-label="Standard output text"'), status);
        assert.ok(markup.includes('aria-label="Standard error text"'), status);
        assert.equal((markup.match(/<h2\b/g) ?? []).length, 2, status);
        assert.equal((markup.match(/class="pipeline-console-sequence"/g) ?? []).length, 1, status);
        assert.equal((markup.match(/\stabindex=/gi) ?? []).length, 0, status);
        assert.ok(markup.indexOf('id="pipeline-console-standard-output-section"') <
            markup.indexOf('id="pipeline-console-standard-error-section"'), status);
        assert.ok(markup.includes('Progress: &lt;table&gt;\n  rows=1\n'), status);
        assert.equal(markup.includes('Run completed.'), false, status);
        assert.ok(markup.includes('WARNING: Using included pipeline code.'), status);
    }
});

test('console polls active runs and stops at terminal states', () => {
    let options: ConsoleQueryOptions;
    const Component = loadPipelineConsoleView((value) => { options = value; });
    renderToStaticMarkup(react.createElement(Component, {
        run: { status: RunStatus.RUNNING } as PipelineRun,
    }));
    assert.equal(options!.enabled, true);
    for (const status of Object.values(RunStatus)) {
        assert.equal(options!.refetchInterval({ state: { data: { status } } }),
            ACTIVE_PIPELINE_RUN_STATUSES.includes(status) ? 1000 : false, status);
    }
    renderToStaticMarkup(react.createElement(Component));
    assert.equal(options!.enabled, false);
});

test('console explains missing output and retains logs on refresh failure', () => {
    const Component = loadPipelineConsoleView(undefined, { isError: true });
    const empty = renderToStaticMarkup(react.createElement(Component));
    assert.ok(empty.includes('Select a run'));
    const failedRefresh = renderToStaticMarkup(react.createElement(Component, {
        run: { status: RunStatus.RUNNING, stdout: 'Captured before disconnect' } as PipelineRun,
    }));
    assert.ok(failedRefresh.includes('Unable to refresh logs'));
    assert.ok(failedRefresh.includes('Captured before disconnect'));
    assert.ok(failedRefresh.includes('Retry'));
});

test('console displays newly fetched output instead of a stale selected-run snapshot', () => {
    const Component = loadPipelineConsoleView(undefined, {
        data: { status: RunStatus.RUNNING, stdout: 'New Spark progress' },
    });
    const markup = renderToStaticMarkup(react.createElement(Component, {
        run: { status: RunStatus.RUNNING, stdout: 'Previous progress' } as PipelineRun,
    }));
    assert.ok(markup.includes('New Spark progress'));
    assert.equal(markup.includes('Previous progress'), false);
});

test('log-only updates advance independently of cached status snapshots', async () => {
    let options!: ConsoleQueryOptions;
    let stdout = 'First Spark message';
    const run = { runId: 'live', status: RunStatus.RUNNING } as PipelineRun;
    const Component = loadPipelineConsoleView((value) => { options = value; }, {},
        async () => ({ ...run, stdout }));
    renderToStaticMarkup(react.createElement(Component, { run }));
    const client = new QueryClient();
    try {
        await client.fetchQuery(options);
        client.setQueryData(['run'], run);
        stdout += '\nSecond Spark message';
        const updated = await client.fetchQuery(options);
        assert.equal(updated.stdout, stdout);
        assert.equal(client.getQueryData<PipelineRun>(['run'])?.stdout, undefined);
    } finally {
        client.clear();
    }
});

function loadPipelineConsoleView(
    onQuery?: (options: ConsoleQueryOptions) => void,
    result: Record<string, unknown> = {},
    fetchRun: () => Promise<PipelineRun> = async () => ({} as PipelineRun),
): ComponentType<{ run?: PipelineRun }> {
    const source = readFileSync(new URL(
        '../../../../src/web/components/pipeline/bottom-panel/PipelineConsoleView.tsx', import.meta.url,
    ), 'utf8');
    const compiled = ts.transpileModule(source, {
        compilerOptions: {
            jsx: ts.JsxEmit.ReactJSX,
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2022,
        },
    });
    const dependencies: Record<string, unknown> = {
        '../../ui/AppIcon': { AppIcon: () => null },
        '../../ui/EmptyState': { EmptyState: ({ title, detail }: { title: string; detail: string }) =>
            react.createElement('div', null, title, detail) },
        'lucide-react': { ChevronDown: 'svg' },
        react,
        'react/jsx-runtime': jsxRuntime,
        '@tanstack/react-query': { useQuery: (options: Parameters<NonNullable<typeof onQuery>>[0]) => {
            onQuery?.(options);
            return result;
        } },
        '../../../api/pipelineRegistryClient.ts': { getPipelineRun: fetchRun },
        '../../../query/queryKeys.ts': { queryKeys: { pipelines: { run: () => ['run'] } } },
        '../../../../shared/status/run.ts': {
            ACTIVE_PIPELINE_RUN_STATUSES,
            RunStatus,
        },
        '../../../utils/pipelineRunPresentation.ts': {
            pipelineRunOutputSections,
        },
    };
    const componentExports: {
        PipelineConsoleView?: ComponentType<{ run?: PipelineRun }>;
    } = {};
    const loadComponent = runInThisContext(
        `(function(require, exports) {${compiled.outputText}\n})`,
    );
    loadComponent((id: string) => {
        assert.ok(id in dependencies, `Unexpected component dependency: ${id}`);
        return dependencies[id];
    }, componentExports);
    assert.ok(componentExports.PipelineConsoleView);
    return componentExports.PipelineConsoleView;
}
