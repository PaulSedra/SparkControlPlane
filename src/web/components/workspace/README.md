# Source workspace

`PipelineWorkspaceView` displays selected asset source in read-only mode with
line numbers, an active source line, and a scroll area.
Python and SQL use bundled syntax grammars; text remains uncolored. Highlighting
runs on the complete file so multiline strings and comments retain their syntax
across line boundaries. Tokens render as escaped React text and preserve source
whitespace. Colors adapt to light and dark themes. No editing or source writes
are available. Loading, error, and unavailable states belong to the parent view.
