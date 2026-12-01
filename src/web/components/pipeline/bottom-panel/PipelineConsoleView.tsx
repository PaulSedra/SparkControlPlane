/**
 * @fileoverview Selected-run console with independent full-detail polling.
 */

import { ChevronDown } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject, WheelEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { PipelineRun } from '../../../../shared/pipelineRegistryTypes.ts';
import { ACTIVE_PIPELINE_RUN_STATUSES, RunStatus } from '../../../../shared/status/run.ts';
import { getPipelineRun } from '../../../api/pipelineRegistryClient.ts';
import { queryKeys } from '../../../query/queryKeys.ts';
import { pipelineRunOutputSections } from '../../../utils/pipelineRunPresentation.ts';
import { AppIcon } from '../../ui/AppIcon';
import { EmptyState } from '../../ui/EmptyState';

const STDOUT_CATEGORIES = ['SETUP', 'FLOW', 'ERROR', 'OTHER'] as const;
const LOG_LEVELS = ['TRACE', 'DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL', 'OTHER'] as const;
const CONSOLE_TIMESTAMP_PREFIX = /^\d{2,4}[-/]\d{2}[-/]\d{2}[ T]\d{2}:\d{2}:\d{2}/;
const STDERR_LEVELS = ['TRACE', 'DEBUG', 'INFO', 'WARNING', 'WARN', 'ERROR', 'FATAL', 'CRITICAL'] as const;
const SETUP_PREFIXES = [
    'loading pipeline spec',
    'creating spark session',
    'creating dataflow graph',
    'registering graph elements',
    'loading definitions',
    'importing',
    'registering sql file',
] as const;

type ConsoleSection = ReturnType<typeof pipelineRunOutputSections>[number];

/**
 * Polls captured output once per second while visible and active. Each stream
 * owns its collapse state and scrollbar while both headings remain visible.
 */
export function PipelineConsoleView({ run }: Readonly<{ run?: PipelineRun }>) {
    const query = useQuery({
        queryKey: [...queryKeys.pipelines.run(run?.pipelineId ?? '', run?.runId ?? ''), 'console'],
        queryFn: ({ signal }) => getPipelineRun(run!.runId, signal),
        enabled: run != null,
        refetchInterval: (state) => {
            const status = state.state.data?.status ?? run?.status ?? RunStatus.UNKNOWN;
            return ACTIVE_PIPELINE_RUN_STATUSES.includes(status) ? 1000 : false;
        },
    });
    const output = query.data ?? run;
    const sections = useMemo(() => pipelineRunOutputSections(output), [output]);
    const runStatus = output?.status ?? run?.status ?? RunStatus.UNKNOWN;
    const stdoutStreamClass = getStdoutStreamClass(runStatus);
    const streamSections = useRef<Record<string, HTMLElement | null>>({});
    const [activeSection, setActiveSection] = useState<string>();
    const followTails = useRef<Record<string, boolean>>({});
    const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
    const [selectedLevels, setSelectedLevels] = useState<Record<string, string[]>>({});

    const updateFollowTail = useCallback((label: string) => {
        const element = streamSections.current[label];
        if (element == null) return;

        followTails.current[label] = element.scrollHeight - element.scrollTop - element.clientHeight < 24;
    }, []);
    const toggleSection = useCallback((label: string, visible: boolean) => {
        setActiveSection(label);
        setCollapsedSections((current) => ({ ...current, [label]: visible }));
    }, []);
    const toggleLevel = useCallback((label: string, level: string) => {
        setSelectedLevels((current) => {
            const selected = current[label] ?? [];
            const next = selected.includes(level)
                ? selected.filter((currentLevel) => currentLevel !== level)
                : [...selected, level];
            return { ...current, [label]: next };
        });
    }, []);
    const activateAdjacentSection = useCallback((label: string, event: WheelEvent<HTMLDivElement>) => {
        const element = event.currentTarget;
        const atEnd = element.scrollTop + element.clientHeight >= element.scrollHeight - 1;
        const index = sections.findIndex((section) => section.label === label);
        let nextIndex = -1;
        if (event.deltaY > 0 && atEnd) nextIndex = index + 1;
        if (event.deltaY < 0 && element.scrollTop <= 0) nextIndex = index - 1;

        const nextSection = sections[nextIndex];
        if (nextSection != null && !collapsedSections[nextSection.label]) {
            setActiveSection(nextSection.label);
        }
    }, [collapsedSections, sections]);

    useEffect(() => {
        if (!ACTIVE_PIPELINE_RUN_STATUSES.includes(runStatus)) return;
        for (const section of sections) {
            const element = streamSections.current[section.label];
            const isCollapsed = collapsedSections[section.label] ?? false;
            if (element != null && !isCollapsed && followTails.current[section.label] !== false) {
                element.scrollTop = Math.max(0, element.scrollHeight - element.clientHeight);
            }
        }
    }, [collapsedSections, runStatus, sections]);

    return (
        <div aria-labelledby="pipeline-console-tab" className="pipeline-console" id="pipeline-console-panel" role="tabpanel">
            {query.isError && (
                <output className="pipeline-console-refresh-message">
                    Unable to refresh logs. Showing captured output.{' '}
                    <button onClick={() => void query.refetch()} type="button">Retry</button>
                </output>
            )}
            <div aria-label="Captured run output" className="pipeline-console-sequence">
                {sections.map((section) => {
                    const isCollapsed = collapsedSections[section.label] ?? false;
                    const isVisible = !isCollapsed && section.label === (activeSection ?? sections[0]?.label);
                    const streamClass = getStreamClass(section.label, stdoutStreamClass);
                    const levels = selectedLevels[section.label] ?? [];
                    const options = section.label === 'Standard output' ? STDOUT_CATEGORIES : LOG_LEVELS;

                    return (
                        <PipelineConsoleSection
                            collapsed={!isVisible}
                            key={section.label}
                            levels={levels}
                            options={options}
                            section={section}
                            streamClass={streamClass}
                            visible={isVisible}
                            onLevelToggle={toggleLevel}
                            onScroll={updateFollowTail}
                            onSectionToggle={toggleSection}
                            onWheel={activateAdjacentSection}
                            streamRef={streamSections}
                        />
                    );
                })}
                {sections.length === 0 && (
                    <EmptyState
                        detail={run == null ? 'Select a run to inspect its logs.' : 'Captured stdout and stderr will appear here.'}
                        icon={null}
                        title={getEmptyStateTitle(query.isPending, run, output)}
                    />
                )}
            </div>
        </div>
    );
}

function PipelineConsoleSection({
    collapsed,
    levels,
    options,
    section,
    streamClass,
    visible,
    onLevelToggle,
    onScroll,
    onSectionToggle,
    onWheel,
    streamRef,
}: Readonly<{
    collapsed: boolean;
    levels: readonly string[];
    options: readonly string[];
    section: ConsoleSection;
    streamClass: string;
    visible: boolean;
    onLevelToggle: (label: string, level: string) => void;
    onScroll: (label: string) => void;
    onSectionToggle: (label: string, visible: boolean) => void;
    onWheel: (label: string, event: WheelEvent<HTMLDivElement>) => void;
    streamRef: RefObject<Record<string, HTMLElement | null>>;
}>) {
    const sectionId = section.label.toLowerCase().replaceAll(' ', '-');
    const outputId = `pipeline-console-${sectionId}-output`;

    return (
        <section
            aria-label={section.label}
            className={`pipeline-console-card ${streamClass}`}
            data-active={visible}
            data-collapsed={collapsed}
            id={`pipeline-console-${sectionId}-section`}
        >
            <div className={`pipeline-console-stream-heading ${streamClass}`}>
                <h2>
                    <button
                        aria-controls={outputId}
                        aria-expanded={visible}
                        aria-label={`${visible ? 'Collapse' : 'Expand'} ${section.label}`}
                        className="pipeline-console-stream-toggle"
                        type="button"
                        onClick={() => onSectionToggle(section.label, visible)}
                    >
                        <AppIcon className={visible ? 'expanded' : undefined} icon={ChevronDown} size="status" />
                        <span>{section.label}</span>
                    </button>
                </h2>
                <fieldset className="pipeline-console-levels">
                    <legend className="pipeline-console-visually-hidden">{section.label} log levels</legend>
                    {options.map((level) => (
                        <button
                            aria-pressed={levels.includes(level)}
                            key={level}
                            type="button"
                            onClick={() => onLevelToggle(section.label, level)}
                        >
                            {level}
                        </button>
                    ))}
                </fieldset>
            </div>
            <div
                aria-label={`${section.label} text`}
                className={`pipeline-console-stream ${streamClass}`}
                inert={!visible}
                onScroll={() => onScroll(section.label)}
                onWheel={(event) => onWheel(section.label, event)}
                ref={(element) => { streamRef.current[section.label] = element; }}
            >
                <pre id={outputId}>{filterConsoleLines(section.text, levels, section.label === 'Standard output')}</pre>
            </div>
        </section>
    );
}

function getStdoutStreamClass(status: PipelineRun['status']): string {
    if (status === RunStatus.SUCCEEDED) return 'pipeline-console-stream-success';
    if (ACTIVE_PIPELINE_RUN_STATUSES.includes(status)) return 'pipeline-console-stream-warning';
    return 'pipeline-console-stream-error';
}

function getStreamClass(label: string, stdoutClass: string): string {
    if (label === 'Standard error') return 'pipeline-console-stream-error';
    return stdoutClass;
}

function getEmptyStateTitle(queryPending: boolean, run?: PipelineRun, output?: PipelineRun): string {
    if (queryPending && run != null) return 'Loading logs...';
    const status = output?.status ?? run?.status;
    if (run != null && status != null && ACTIVE_PIPELINE_RUN_STATUSES.includes(status)) {
        return 'Waiting for run output...';
    }
    return 'No captured output';
}

/** Filters original lines by stdout category or stderr level without restyling. */
function filterConsoleLines(text: string, selectedLevels: readonly string[], isStdout: boolean): string {
    if (selectedLevels.length === 0) return text;

    let inTraceback = false;
    let filteredText = '';
    for (const line of splitConsoleLines(text)) {
        const { message, hasTimestamp } = stripConsoleTimestamp(line);
        if (hasTimestamp) inTraceback = false;
        if (isStdout && message.startsWith('Traceback (most recent call last):')) inTraceback = true;
        const level = isStdout ? getStdoutCategory(message, inTraceback) : getStderrLevel(message);
        if (selectedLevels.includes(level)) filteredText += line;
    }
    return filteredText;
}

function splitConsoleLines(text: string): string[] {
    const lines: string[] = [];
    let lineStart = 0;
    for (let index = 0; index < text.length; index += 1) {
        if (text.codePointAt(index) === 10) {
            lines.push(text.slice(lineStart, index + 1));
            lineStart = index + 1;
        }
    }
    if (lineStart < text.length) lines.push(text.slice(lineStart));
    return lines;
}

function stripConsoleTimestamp(line: string): Readonly<{ message: string; hasTimestamp: boolean }> {
    const timestamp = CONSOLE_TIMESTAMP_PREFIX.exec(line)?.[0];
    if (timestamp == null) return { message: line, hasTimestamp: false };

    let message = line.slice(timestamp.length);
    if (message.startsWith('.')) {
        message = message.slice(1);
        while (isDigit(message.codePointAt(0))) message = message.slice(1);
    }
    if (message.startsWith('Z')) message = message.slice(1);
    if (message.startsWith('+') || message.startsWith('-')) {
        message = message.slice(1);
        while (isDigit(message.codePointAt(0)) || message.startsWith(':')) message = message.slice(1);
    }
    if (message.startsWith(':')) message = message.slice(1);
    return { message: message.trimStart(), hasTimestamp: true };
}

function getStdoutCategory(message: string, inTraceback: boolean): string {
    const normalized = message.toLowerCase();
    if (isSetupMessage(normalized)) return 'SETUP';
    if (startsWithWord(normalized, 'starting run') || startsWithWord(normalized, 'flow') ||
        startsWithWord(normalized, 'run is')) return 'FLOW';
    return inTraceback ? 'ERROR' : 'OTHER';
}

function isSetupMessage(message: string): boolean {
    if (SETUP_PREFIXES.some((prefix) => message.startsWith(prefix))) return true;
    if (!message.startsWith('found ')) return false;
    let index = 'found '.length;
    while (isDigit(message.codePointAt(index))) index += 1;
    return index > 'found '.length && message.startsWith(' file', index);
}

function getStderrLevel(message: string): string {
    const normalized = message.toUpperCase();
    const content = normalized.startsWith('[') ? normalized.slice(1) : normalized;
    for (const level of STDERR_LEVELS) {
        if (!startsWithWord(content, level)) continue;
        if (level === 'WARNING') return 'WARN';
        if (level === 'CRITICAL') return 'FATAL';
        return level;
    }
    return 'OTHER';
}

function startsWithWord(text: string, prefix: string): boolean {
    if (!text.startsWith(prefix)) return false;
    const nextCharacter = text.codePointAt(prefix.length);
    return !isWordCharacter(nextCharacter);
}

function isWordCharacter(character: number | undefined): boolean {
    if (character == null) return false;
    return (character >= 48 && character <= 57) || (character >= 65 && character <= 90) ||
        (character >= 97 && character <= 122) || character === 95;
}

function isDigit(character: number | undefined): boolean {
    if (character == null) return false;
    return character >= 48 && character <= 57;
}
