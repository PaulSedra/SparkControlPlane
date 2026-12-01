# Spark Control Plane

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/license/apache-2-0)
[![Release Spark Control Plane](https://img.shields.io/github/v/release/PaulSedra/SparkControlPlane?label=Release%20Spark%20Control%20Plane)](https://github.com/PaulSedra/SparkControlPlane/releases/latest)
[![Test coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FPaulSedra%2FSparkControlPlane%2Fcoverage%2Fcoverage.json)](tests/README.md)
[![Lines of code](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FPaulSedra%2FSparkControlPlane%2Fcoverage%2Flines-of-code.json)](src/)
[![Node.js](https://img.shields.io/badge/Node.js-24.19.0-339933)](package.json)

Spark Control Plane is a web UI for managing Apache Spark Declarative Pipelines
(SDP). Discover pipeline projects, explore datasets and lineage, deploy pipeline
versions, schedule runs, and monitor execution through Spark Standalone. Each
pipeline run submits one application for the complete pipeline and runs as a
finite Spark Pipelines update.

[Capabilities](#capabilities) ·
[Compatibility](#build--compatibility-status) ·
[Feature roadmap](#feature-roadmap) ·
[Screenshots](#screenshots) ·
[Quick start](#quick-start) ·
[Documentation](#documentation) ·
[Development](#development) ·
[License](#license)

## Capabilities

- Discover and inspect pipeline definitions from mounted project files.
- Visualize declared datasets, Python outputs, flows, and lineage.
- Deploy source versions and submit runs through the Spark Pipelines CLI.
- Submit one Spark Standalone application per pipeline run. Each application
  runs the full pipeline graph; Spark does not submit one application per node.
- Schedule runs and route webhook and file-arrival events.
- Browse Polaris or Spark catalog metadata and preview bounded samples through
  short-lived Spark applications submitted to the configured Standalone master.
- Persist pipeline identity, deployments, run state, and history in PostgreSQL.

The [source architecture guide](src/README.md) is the canonical overview of
system boundaries and data flow. The [server guide](src/server/README.md)
contains the detailed server architecture and behavior contracts.

## Build & Compatibility Status

This table summarizes the pull request checks and scheduled compatibility builds for each branch.

| Branch       | Status                                                                                                                                                                                                                                                                                                   |
|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `main`       | [![Build / Apache Spark 4.2.0, Java 25](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-25.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-25.yml)                                                       |
|              | [![Build / Apache Spark 4.2.0, Java 21](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21.yml)                                                       |
|              | [![Build / Apache Spark 4.2.0, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-17.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-17.yml)                                                       |
|              | [![Build / Apache Spark 4.1.3, Java 25](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-25.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-25.yml)                                                       |
|              | [![Build / Apache Spark 4.1.3, Java 21](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-21.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-21.yml)                                                       |
|              | [![Build / Apache Spark 4.1.3, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17.yml)                                                       |
|              | [![Build / Apache Spark 4.1.2, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17.yml)                                                       |
|              | [![Build / Apache Spark 4.1.1, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17.yml)                                                       |
|              | [![Build / Apache Spark 4.1.0, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17.yml)                                                       |
|              | [![Build / Apache Spark 4.2.0, Java 21, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21-polaris-1.7.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21-polaris-1.7.yml)                  |
|              | [![Build / Apache Spark 4.1.3, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17-polaris-1.7.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17-polaris-1.7.yml)                  |
|              | [![Build / Apache Spark 4.1.2, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17-polaris-1.7.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17-polaris-1.7.yml)                  |
|              | [![Build / Apache Spark 4.1.1, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17-polaris-1.7.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17-polaris-1.7.yml)                  |
|              | [![Build / Apache Spark 4.1.0, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17-polaris-1.7.yml/badge.svg?branch=main)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17-polaris-1.7.yml)                  |
| `branch-0.2` | [![Build / Apache Spark 4.2.0, Java 25](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-25.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-25.yml)                                                 |
|              | [![Build / Apache Spark 4.2.0, Java 21](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21.yml)                                                 |
|              | [![Build / Apache Spark 4.2.0, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-17.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-17.yml)                                                 |
|              | [![Build / Apache Spark 4.1.3, Java 25](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-25.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-25.yml)                                                 |
|              | [![Build / Apache Spark 4.1.3, Java 21](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-21.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-21.yml)                                                 |
|              | [![Build / Apache Spark 4.1.3, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17.yml)                                                 |
|              | [![Build / Apache Spark 4.1.2, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17.yml)                                                 |
|              | [![Build / Apache Spark 4.1.1, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17.yml)                                                 |
|              | [![Build / Apache Spark 4.1.0, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17.yml)                                                 |
|              | [![Build / Apache Spark 4.2.0, Java 21, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21-polaris-1.7.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21-polaris-1.7.yml)            |
|              | [![Build / Apache Spark 4.1.3, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17-polaris-1.7.yml/badge.svg?branch=branch-0.2&event=push)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17-polaris-1.7.yml) |
|              | [![Build / Apache Spark 4.1.2, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17-polaris-1.7.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17-polaris-1.7.yml)            |
|              | [![Build / Apache Spark 4.1.1, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17-polaris-1.7.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17-polaris-1.7.yml)            |
|              | [![Build / Apache Spark 4.1.0, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17-polaris-1.7.yml/badge.svg?branch=branch-0.2)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17-polaris-1.7.yml)            |
| `branch-0.1` | [![Build / Apache Spark 4.2.0, Java 25](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-25.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-25.yml)                                                 |
|              | [![Build / Apache Spark 4.2.0, Java 21](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21.yml)                                                 |
|              | [![Build / Apache Spark 4.2.0, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-17.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-17.yml)                                                 |
|              | [![Build / Apache Spark 4.1.3, Java 25](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-25.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-25.yml)                                                 |
|              | [![Build / Apache Spark 4.1.3, Java 21](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-21.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-21.yml)                                                 |
|              | [![Build / Apache Spark 4.1.3, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17.yml)                                                 |
|              | [![Build / Apache Spark 4.1.2, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17.yml)                                                 |
|              | [![Build / Apache Spark 4.1.1, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17.yml)                                                 |
|              | [![Build / Apache Spark 4.1.0, Java 17](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17.yml)                                                 |
|              | [![Build / Apache Spark 4.2.0, Java 21, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21-polaris-1.7.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.2.0-java-21-polaris-1.7.yml)            |
|              | [![Build / Apache Spark 4.1.3, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17-polaris-1.7.yml/badge.svg?branch=branch-0.1&event=push)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.3-java-17-polaris-1.7.yml) |
|              | [![Build / Apache Spark 4.1.2, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17-polaris-1.7.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.2-java-17-polaris-1.7.yml)            |
|              | [![Build / Apache Spark 4.1.1, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17-polaris-1.7.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.1-java-17-polaris-1.7.yml)            |
|              | [![Build / Apache Spark 4.1.0, Java 17, Polaris 1.7](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17-polaris-1.7.yml/badge.svg?branch=branch-0.1)](https://github.com/PaulSedra/SparkControlPlane/actions/workflows/spark-4.1.0-java-17-polaris-1.7.yml)            |

## Feature Roadmap

This roadmap outlines planned features for a future `1.0` release.

### Execution and Run Tracking

- [x] **Serverless pipeline execution.** Each run starts a driver in the
  Control Plane container and submits one Spark application to the configured
  Standalone master. The master allocates executors on its workers.
- [ ] **Per-pipeline run tracking.** Have each driver report stages for its
  pipeline, enabling independent run tracking and clearer time spent queued,
  provisioning, and executing.

### Deployment and Editing

- [ ] **Managed spark stack.** Give the user the option to let SCP manage the
  entire spark stack.
- [ ] **Version-controlled deployments.** Support pipelines deployed through a
  version control system.
- [ ] **Workspace editor and commits.** Add live code editing and commits in the
  workspace.
- [ ] **Pipeline definition editor.** Add live editing for pipeline definitions.

### Search and Navigation

- [ ] **App-wide search.** Make the global search bar search across the application,
  including data, notebooks, recent items, and other supported content.

### Alerts and Compatibility

- [ ] **Pipeline failure alerts.** Support custom webhooks and email; Slack and
  Microsoft Teams integrations are under consideration.
- [ ] **Automated compatibility and feature testing.** Test supported Spark
  versions and catalog implementations for compatibility and feature coverage.

### Triggers and Catalogs

- [ ] **Additional trigger types.** Add filesystem and AWS triggers.
- [ ] **Additional catalogs.** Add Unity Catalog; Gravitino and Hive are under
  consideration.

## Screenshots

These screenshots come from the repository's local demo stack.

![Jobs and pipelines in dark mode](docs/screenshots/demo-pipelines-dark.png)

![Getting Started SQL pipeline view split vertically with light mode on the left and dark mode on the right](docs/screenshots/demo-pipeline-detail-light-dark.png)

## Quick start

The local demo requires Node.js 24.19.0, Docker Engine, and Docker Compose v2.20
or later. `npm run demo:up` starts PostgreSQL, a local Spark Standalone master
and worker, and the Control Plane. Pipeline runs use one application each; each
Spark-backed catalog or preview query uses a short-lived application on that
master. The demo worker and Spark applications are capped at 2 executor cores.

```powershell
npm ci
npm run demo:up
```

The command prints the Control Plane and Spark Master browser links with their
assigned loopback ports. Stop the demo with:

```powershell
npm run demo:down
```

For host-based Vite development with external services, configure the process
environment using the [deployment guide](docs/deployment.md) and [operations
runbook](docs/operations.md), then run `npm run dev`.

## Documentation

This README is the project entry point. Each topic's detailed guide is its
source of truth; update that guide when its facts or contracts change.

| Topic                                       | Source of truth                                                                            |
|---------------------------------------------|--------------------------------------------------------------------------------------------|
| System boundaries and source areas          | [Source architecture](src/README.md)                                                       |
| Deployment and environment configuration    | [Deployment guide](docs/deployment.md)                                                     |
| Startup, runtime behavior, and recovery     | [Operations runbook](docs/operations.md)                                                   |
| PostgreSQL schema, migrations, and recovery | [PostgreSQL persistence](docs/postgres-persistence.md)                                     |
| HTTP route behavior                         | [API characterization](docs/api-characterization.md)                                       |
| Machine-readable HTTP schema                | [OpenAPI document](docs/openapi.json)                                                      |
| Pipeline discovery and execution            | [Pipeline module](src/server/pipeline/README.md)                                           |
| Web application                             | [Web application](src/web/README.md)                                                       |
| UI colors                                   | [Color inventory](.codex/skills/web-development/references/color-inventory.md)             |
| UI icons                                    | [Icon inventory](.codex/skills/web-development/references/icon-inventory.md)               |
| Example projects                            | [Example pipelines](examples/README.md)                                                    |
| Container files and local demo              | [Container configuration](docker/README.md)                                                |
| Test suites                                 | [Test guide](tests/README.md) and [managed integration tests](tests/integration/README.md) |

Other server and shared-module guides are located beside their source under
`src/`.

## Development

Install dependencies, configure the external services, then start the Vite
development server:

```powershell
npm ci
npm run dev
```

Run the core local checks with:

```powershell
npm run lint
npm run build
npm run test:unit
```

The [test guide](tests/README.md) lists the remaining local and managed
integration suites.

## Security

- Mount only trusted pipeline projects. Python definitions are imported during
  graph discovery and can execute code.
- Keep control-plane, Spark, and database endpoints on trusted networks. The
  deployment guide describes the API exposure boundary.
- Do not commit credentials, runtime state, or private pipeline data.

## Contributing

Keep changes focused and include validation evidence. Keep each behavior or
contract in its owning guide. Follow the nearest `AGENTS.md` or `README.md` for repository
instructions.

## License

Unless a file or asset has a separate notice, project-authored source code and
documentation are licensed under the Apache License 2.0. See [LICENSE](LICENSE)
and [NOTICE](NOTICE) for the terms, third-party attributions and affiliations.
