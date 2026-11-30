# Catalog change instructions

Read the [catalog adapter architecture](README.md) and
[`../README.md`](../README.md) before changing this module.

- Preserve the query-driver boundary, helper ownership, and bounded result
  contract described in the README. Keep row and byte limits, but don't impose
  an elapsed-time limit on Spark queries.
- Validate qualified catalog and schema values, quote identifiers before Spark
  SQL use, and retain row and byte limits plus subprocess cleanup behavior.
- Keep catalog and monitoring requests on their existing service paths.
- Preserve the documented distinction between unsupported metadata and
  permission, connection, or unexpected failures.
- Keep credential filtering and embedded URI redaction in metadata responses.
