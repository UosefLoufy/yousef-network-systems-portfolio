# InfraPulse

InfraPulse is a dependency-free TCP health checker for network and infrastructure work, built by Uosef Abd El Hakem. It checks whether configured TCP services are reachable, measures connection latency, classifies each target as **up**, **slow**, or **down**, and can record check history in SQLite and POST alerts to a webhook when a target needs attention.

It runs on the Python standard library alone (Python 3.11 or newer) — nothing to install, which makes it easy to drop onto a jump host, a monitoring box, or a CI runner.

## Features

- TCP reachability and connection-latency checks for any number of targets.
- Status classification: `up`, `slow` (latency above a configurable threshold), `down`.
- JSON or TOML config file; command-line flags override config values.
- Human-readable table output, or machine-readable JSON with `--json`.
- Optional SQLite check history with per-target uptime reporting.
- Optional webhook alerting (JSON POST) when a target is slow or down.
- Clean exit codes for shell scripts, cron, and CI gates.

## Quick start

From the repository root:

```bash
python3 projects/infrapulse/health_check.py
```

With no arguments it checks a public DNS resolver (`1.1.1.1:53`) and an HTTPS endpoint (`example.com:443`). Check your own endpoints with repeatable `--target NAME=HOST:PORT` flags:

```bash
python3 projects/infrapulse/health_check.py \
  --target gateway=192.168.1.1:443 \
  --target dns=10.0.0.53:53 \
  --timeout 1.5
```

Output:

```text
InfraPulse · TCP service health check
========================================================================
SERVICE  STATUS   LATENCY  ENDPOINT
------------------------------------------------------------------------
gateway  UP         3.2 ms  192.168.1.1:443 · TCP connection accepted
dns      UP         1.8 ms  10.0.0.53:53 · TCP connection accepted
------------------------------------------------------------------------
SUMMARY  2/2 services available (2 up, 0 slow, 0 down) · health 100.0%
```

## Configuration

Pass `--config PATH` with a `.json` or `.toml` file. An example config ships next to the script as `infrapulse.example.json`; copy it and edit the targets. The same settings in TOML:

```toml
timeout = 2.0
slow_threshold_ms = 500
history_db = "infrapulse-history.db"
# webhook_url = "https://hooks.example.net/your-endpoint"

[[targets]]
name = "dns"
host = "1.1.1.1"
port = 53

[[targets]]
name = "https"
host = "example.com"
port = 443
```

| Key | Type | Default | Meaning |
| --- | --- | --- | --- |
| `timeout` | number (seconds) | `2.0` | Per-target connection timeout. |
| `slow_threshold_ms` | number (ms) | `500` | Latency above this classifies a reachable target as `slow`. Also accepted as `thresholds.slow_ms`. |
| `history_db` | string (path) | — (off) | SQLite file for recorded checks. Empty string disables. |
| `webhook_url` | string (URL) | — (off) | Alert endpoint. Empty string disables. Prefer the environment variable for real endpoints (see Alerting). |
| `targets` | list | built-in DNS + HTTPS | Entries are `{name, host, port}` tables, or `"name=host:port"` strings. |

Precedence: command-line flags override the config file, which overrides the built-in defaults. In particular, `--target` flags replace the config target list, and `--timeout` / `--slow-threshold-ms` / `--history-db` / `--webhook-url` override their config counterparts. Unknown config keys are rejected with an error so typos surface immediately.

## JSON output

`--json` prints one JSON document — suitable for piping into `jq`, a log shipper, or another script:

```bash
python3 projects/infrapulse/health_check.py --target dns=1.1.1.1:53 --json
```

```json
{
  "checked_at": "2026-12-29T21:22:20+00:00",
  "summary": {"total": 1, "up": 1, "slow": 0, "down": 0, "health_pct": 100.0},
  "results": [
    {
      "target": "dns",
      "host": "1.1.1.1",
      "port": 53,
      "status": "up",
      "latency_ms": 18.412,
      "checked_at": "2026-12-29T21:22:20+00:00",
      "error": null
    }
  ]
}
```

`status` is `up`, `slow`, or `down`; `latency_ms` and `error` are `null` when they do not apply. Timestamps are UTC ISO 8601.

## History and uptime

History recording is off by default, so a plain run has no side effects. Enable it with `--history-db PATH` or the `history_db` config key; every check is then appended to a SQLite database (created if needed):

```bash
python3 projects/infrapulse/health_check.py --config infrapulse.json
python3 projects/infrapulse/health_check.py history --history-db infrapulse-history.db
```

The `history` subcommand (equivalently `--history`) shows per-target uptime and the most recent checks (`--limit N`, default 20; add `--json` for machine-readable output):

```text
InfraPulse · check history
========================================================================
UPTIME BY TARGET  (available = up + slow)
TARGET               CHECKS    UP  SLOW  DOWN   UPTIME
dns                       4     3     1     0   100.0%
https                     4     3     0     1    75.0%
------------------------------------------------------------------------
RECENT CHECKS
2026-12-29T21:22:20+00:00  https                   DOWN        n/a  example.com:443 · [Errno 111] Connection refused
```

A target counts as available for uptime when it is `up` or `slow` (reachable, possibly degraded); the up/slow/down counts are shown separately so degradation stays visible. Run the checker on a schedule (cron, systemd timer, CI) to build a meaningful history. If the database cannot be written, the run prints a warning to stderr and still reports the check results.

## Alerting

When a run finishes with any target `slow` or `down`, InfraPulse POSTs one JSON alert to the configured webhook. Set the URL through the environment so it stays out of files and shell history:

```bash
export INFRAPULSE_WEBHOOK_URL="https://hooks.example.net/your-endpoint"
python3 projects/infrapulse/health_check.py --config infrapulse.json
```

The URL can also come from `--webhook-url` or the config `webhook_url` key (precedence: flag, then environment, then config). The payload contains the run summary plus only the targets that need attention:

```json
{
  "event": "infrapulse.alert",
  "checked_at": "2026-12-29T21:22:20+00:00",
  "summary": {"total": 2, "up": 1, "slow": 0, "down": 1, "health_pct": 50.0},
  "alerts": [
    {"target": "https", "host": "example.com", "port": 443, "status": "down",
     "latency_ms": null, "checked_at": "2026-12-29T21:22:20+00:00",
     "error": "[Errno 111] Connection refused"}
  ]
}
```

No alert is sent when every target is up. A failed alert delivery prints a warning to stderr and never changes the check result or exit code.

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Every target is `up` (or, in history mode, the report was printed). |
| `1` | At least one target is `slow` or `down`. |
| `2` | Usage or configuration error (bad flags, unreadable/invalid config, history requested without a database). |

## Tests

The unit tests use only the standard library (`unittest`, mocks, and localhost sockets — no external network):

```bash
python3 -m unittest discover -s projects/infrapulse/tests -v
```

They cover target parsing, JSON/TOML config loading and validation, up/slow/down classification thresholds, history recording and uptime math, JSON output shape, webhook payload construction and delivery failure handling, CLI/config precedence, and exit codes.

## Scope

InfraPulse performs TCP connection checks: it confirms an endpoint accepts a connection and how long that took. It does not authenticate, speak application protocols, or inspect service internals, so pair it with application-level checks where those matter. It is a focused building block for infrastructure monitoring and troubleshooting workflows — endpoint inventory in a config file, a recorded signal in SQLite, and an alert when the signal degrades.

## Author

Uosef Abd El Hakem — network and infrastructure engineer. InfraPulse is part of his network systems portfolio.
