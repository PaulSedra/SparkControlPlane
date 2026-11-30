/**
 * @fileoverview Filtered pipeline table with favorites, sort, deploy, and run
 * actions.
 */

import {
    ArrowUpDown,
    FileCode2,
    Play,
    Rocket,
    Star,
} from 'lucide-react';
import { EmptyState } from '../ui/EmptyState';
import { AppIcon } from '../ui/AppIcon';
import { StatusIcon } from '../ui/StatusIcon';
import { formatDate } from '../../lib/format';
import { navigateTo } from '../../routes/useCurrentRoute';
import {
    PIPELINE_RUN_STATUS_LABELS,
    statusPresentationForRunStatus,
} from '../../../shared/status/presentation.ts';
import type {
    PipelineRun,
    PipelineSummary,
    RunMode,
} from '../../../shared/pipelineRegistryTypes.ts';
import type { TriggerDefinition } from '../../types/triggerTypes.ts';
import { pipelineTriggerLabel } from './pipelineTriggerPresentation.ts';
import type { JobsAndPipelinesActionStates } from './jobsAndPipelinesRunState.ts';
import type { JobsAndPipelinesSortDirection } from './hooks/useJobsAndPipelinesController';

/**
 * Displays the controller-filtered pipeline registry and row actions.
 *
 * This component does not own discovery or filtering; it reports favorite,
 * sort, deploy, and run intents upward. Pending submissions and active
 * runs are supplied by pipeline ID so simultaneous runs keep their own rows
 * busy. Empty results are distinguished from loading by the caller.
 */
export function JobsAndPipelinesTable({
    actionStates,
    favoriteIds,
    favoritesOnly,
    onDeploy,
    onFavorite,
    onRun,
    onSort,
    pipelines,
    runningPipelineIds,
    sortDirection,
    triggers,
}: Readonly<{
    actionStates: JobsAndPipelinesActionStates;
    favoriteIds: Set<string>;
    favoritesOnly: boolean;
    onDeploy: (pipelineId: string) => void;
    onFavorite: (pipelineId: string) => void;
    onRun: (pipelineId: string, mode?: RunMode) => void;
    onSort: () => void;
    pipelines: PipelineSummary[];
    runningPipelineIds: string[];
    sortDirection: JobsAndPipelinesSortDirection;
    triggers: TriggerDefinition[];
}>) {
    if (pipelines.length === 0) {
        return (
            <EmptyState
                icon={<AppIcon icon={favoritesOnly ? Star : FileCode2} size="empty" />}
                title={favoritesOnly ? 'No favorite pipelines' : 'No pipelines found'}
                detail={favoritesOnly
                    ? 'Star a pipeline to keep it in your favorites.'
                    : 'No pipeline definitions match the current filters.'}
            />
        );
    }

    return (
        <div className="jobs-pipelines-table-wrapper">
            <table className="jobs-pipelines-table">
                <colgroup>
                    <col className="jobs-pipelines-star-column" />
                    <col className="jobs-pipelines-name-column" />
                    <col className="jobs-pipelines-trigger-column" />
                    <col className="jobs-pipelines-runs-column" />
                    <col className="jobs-pipelines-spacer-column" />
                    <col className="jobs-pipelines-actions-column" />
                </colgroup>
                <thead>
                    <tr>
                        <th aria-label="Favorite" />
                        <th>
                            <button
                                aria-label={`Sort by name ${sortDirection === 'ascending' ? 'descending' : 'ascending'}`}
                                className="jobs-pipelines-sort-button"
                                onClick={onSort}
                                type="button"
                            >
                                Name
                                <AppIcon icon={ArrowUpDown} size="status" />
                            </button>
                        </th>
                        <th>Trigger</th>
                        <th>Recent runs</th>
                        <th className="jobs-pipelines-spacer-cell" />
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {pipelines.map((pipeline) => {
                        const favorite = favoriteIds.has(pipeline.id);
                        const canRun = pipeline.currentVersionId != null;
                        const deployBusy = actionStates.deploy.kind === 'running' &&
                            actionStates.deploy.pipelineId === pipeline.id;
                        const runBusy = runningPipelineIds.includes(pipeline.id);

                        return (
                            <tr key={pipeline.id}>
                                <td className="jobs-pipelines-star-cell">
                                    <button
                                        aria-label={favorite
                                            ? `Remove ${pipeline.name} from favorites`
                                            : `Add ${pipeline.name} to favorites`}
                                        aria-pressed={favorite}
                                        className={`jobs-pipelines-star-button ${favorite ? 'active' : ''}`}
                                        onClick={() => onFavorite(pipeline.id)}
                                        type="button"
                                    >
                                        <AppIcon icon={Star} size="status" />
                                    </button>
                                </td>
                                <td>
                                    <button
                                        className="jobs-pipelines-name-link"
                                        onClick={() => navigateTo(`/pipelines/${pipeline.id}`)}
                                        title={`Open ${pipeline.name}`}
                                        type="button"
                                    >
                                        {pipeline.name}
                                    </button>
                                </td>
                                <td>{pipelineTriggerLabel(pipeline.id, triggers)}</td>
                                <td>
                                    <RecentRuns runs={pipeline.recentRuns} />
                                </td>
                                <td className="jobs-pipelines-spacer-cell" />
                                <td>
                                    <div className="jobs-pipelines-row-actions">
                                        <button
                                            aria-label={canRun
                                                ? `Run ${pipeline.name}`
                                                : `Deploy ${pipeline.name}`}
                                            className="jobs-pipelines-row-action jobs-pipelines-row-action--primary"
                                            disabled={canRun ? runBusy : deployBusy}
                                            onClick={() => canRun
                                                ? onRun(pipeline.id)
                                                : onDeploy(pipeline.id)}
                                            title={canRun ? 'Run pipeline' : 'Deploy pipeline'}
                                            type="button"
                                        >
                                            <AppIcon icon={canRun ? Play : Rocket} size="status" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

function RecentRuns({ runs }: Readonly<{ runs: PipelineRun[] }>) {
    const displayedRuns = runs.slice(0, 5).reverse();
    const emptySlots = Math.max(0, 5 - displayedRuns.length);
    const slots: Array<PipelineRun | undefined> = [
        ...Array.from({ length: emptySlots }, () => undefined),
        ...displayedRuns,
    ];

    return (
        <span aria-label="Recent pipeline runs" className="jobs-pipelines-recent-runs">
            {slots.map((run, index) => run == null ? (
                <span aria-hidden="true" className="jobs-pipelines-run-slot" key={`empty-${index}`} />
            ) : (
                <span
                    className="jobs-pipelines-run-status"
                    key={run.runId}
                    title={`${PIPELINE_RUN_STATUS_LABELS[run.status]} — ${formatDate(run.startedAt)}`}
                >
                    <StatusIcon
                        label={`${PIPELINE_RUN_STATUS_LABELS[run.status]} ${formatDate(run.startedAt)}`}
                        status={statusPresentationForRunStatus(run.status)}
                    />
                </span>
            ))}
        </span>
    );
}
