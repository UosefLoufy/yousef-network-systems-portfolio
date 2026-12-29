#!/usr/bin/env python3
"""InfraPulse: dependency-free TCP service health checker.

Checks TCP endpoints for reachability and connection latency, classifies each
target as up / slow / down, and can record history in SQLite and POST alerts
to a webhook. Standard library only; requires Python 3.11+ (tomllib).
"""

from __future__ import annotations

import argparse
import json
import os
import socket
import sqlite3
import sys
import time
import tomllib
import urllib.request
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path

DEFAULT_TIMEOUT = 2.0
DEFAULT_SLOW_THRESHOLD_MS = 500.0
DEFAULT_TARGETS: tuple[tuple[str, str, int], ...] = (
    ("dns", "1.1.1.1", 53),
    ("https", "example.com", 443),
)
WEBHOOK_ENV_VAR = "INFRAPULSE_WEBHOOK_URL"


class ConfigError(ValueError):
    """Raised when a config file is missing, malformed, or invalid."""


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


@dataclass(frozen=True)
class CheckResult:
    name: str
    host: str
    port: int
    status: str  # "up", "slow", or "down"
    latency_ms: float | None
    detail: str
    checked_at: str = field(default_factory=_now_iso)
    error: str | None = None

    def to_dict(self) -> dict:
        return {
            "target": self.name,
            "host": self.host,
            "port": self.port,
            "status": self.status,
            "latency_ms": round(self.latency_ms, 3) if self.latency_ms is not None else None,
            "checked_at": self.checked_at,
            "error": self.error,
        }


def parse_target(value: str) -> tuple[str, str, int]:
    try:
        name, address = value.split("=", 1)
        host, port_text = address.rsplit(":", 1)
        port = int(port_text)
    except ValueError as exc:
        raise argparse.ArgumentTypeError("use NAME=HOST:PORT, for example web=example.com:443") from exc
    if not name or not host or not 1 <= port <= 65535:
        raise argparse.ArgumentTypeError("target name, host, and port must be valid")
    return name, host, port


def classify(latency_ms: float | None, slow_threshold_ms: float, error: str | None = None) -> str:
    """Return up / slow / down for one check outcome."""
    if error is not None or latency_ms is None:
        return "down"
    if latency_ms > slow_threshold_ms:
        return "slow"
    return "up"


def check_service(
    name: str,
    host: str,
    port: int,
    timeout: float,
    slow_threshold_ms: float = DEFAULT_SLOW_THRESHOLD_MS,
) -> CheckResult:
    started = time.perf_counter()
    try:
        with socket.create_connection((host, port), timeout=timeout):
            latency_ms = (time.perf_counter() - started) * 1000
    except socket.timeout:
        error = f"timeout after {timeout:.1f}s"
        return CheckResult(name, host, port, "down", None, error, error=error)
    except OSError as exc:
        error = str(exc)
        return CheckResult(name, host, port, "down", None, error, error=error)
    status = classify(latency_ms, slow_threshold_ms)
    if status == "slow":
        detail = f"TCP connection accepted, latency above {slow_threshold_ms:g} ms threshold"
    else:
        detail = "TCP connection accepted"
    return CheckResult(name, host, port, status, latency_ms, detail)


# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------


@dataclass
class Config:
    timeout: float | None = None
    slow_threshold_ms: float | None = None
    history_db: str | None = None
    webhook_url: str | None = None
    targets: list[tuple[str, str, int]] | None = None


_CONFIG_KEYS = {"timeout", "slow_threshold_ms", "thresholds", "history_db", "webhook_url", "targets"}


def _positive_number(value: object, key: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or value <= 0:
        raise ConfigError(f"config key '{key}' must be a positive number")
    return float(value)


def _parse_config_target(entry: object) -> tuple[str, str, int]:
    if isinstance(entry, str):
        try:
            return parse_target(entry)
        except argparse.ArgumentTypeError as exc:
            raise ConfigError(f"invalid target {entry!r}: {exc}") from exc
    if isinstance(entry, dict):
        unknown = set(entry) - {"name", "host", "port"}
        if unknown:
            raise ConfigError(f"target {entry!r} has unknown keys: {', '.join(sorted(unknown))}")
        name, host, port = entry.get("name"), entry.get("host"), entry.get("port")
        if not isinstance(name, str) or not name:
            raise ConfigError(f"target {entry!r} needs a non-empty 'name'")
        if not isinstance(host, str) or not host:
            raise ConfigError(f"target {entry!r} needs a non-empty 'host'")
        if isinstance(port, bool) or not isinstance(port, int) or not 1 <= port <= 65535:
            raise ConfigError(f"target {entry!r} needs an integer 'port' between 1 and 65535")
        return name, host, port
    raise ConfigError(f"target entries must be tables or 'name=host:port' strings, got {entry!r}")


def load_config(path: str | Path) -> Config:
    """Load and validate a JSON (.json) or TOML (.toml) config file."""
    config_path = Path(path)
    suffix = config_path.suffix.lower()
    if suffix not in {".json", ".toml"}:
        raise ConfigError(f"config file must end in .json or .toml: {config_path}")
    try:
        raw_bytes = config_path.read_bytes()
    except OSError as exc:
        raise ConfigError(f"cannot read config file {config_path}: {exc}") from exc
    try:
        if suffix == ".json":
            data = json.loads(raw_bytes.decode("utf-8"))
        else:
            data = tomllib.loads(raw_bytes.decode("utf-8"))
    except (ValueError, UnicodeDecodeError) as exc:
        raise ConfigError(f"invalid {suffix[1:].upper()} in {config_path}: {exc}") from exc
    if not isinstance(data, dict):
        raise ConfigError("config root must be a table/object")
    unknown = set(data) - _CONFIG_KEYS
    if unknown:
        raise ConfigError(f"unknown config keys: {', '.join(sorted(unknown))}")

    config = Config()
    if "timeout" in data:
        config.timeout = _positive_number(data["timeout"], "timeout")
    if "slow_threshold_ms" in data:
        config.slow_threshold_ms = _positive_number(data["slow_threshold_ms"], "slow_threshold_ms")
    if "thresholds" in data:
        thresholds = data["thresholds"]
        if not isinstance(thresholds, dict):
            raise ConfigError("config key 'thresholds' must be a table/object")
        unknown_t = set(thresholds) - {"slow_ms", "slow_threshold_ms"}
        if unknown_t:
            raise ConfigError(f"unknown thresholds keys: {', '.join(sorted(unknown_t))}")
        for key in ("slow_ms", "slow_threshold_ms"):
            if key in thresholds:
                config.slow_threshold_ms = _positive_number(thresholds[key], f"thresholds.{key}")
    for key in ("history_db", "webhook_url"):
        if key in data:
            value = data[key]
            if not isinstance(value, str):
                raise ConfigError(f"config key '{key}' must be a string")
            setattr(config, key, value or None)  # empty string disables the feature
    if "targets" in data:
        entries = data["targets"]
        if not isinstance(entries, list) or not entries:
            raise ConfigError("config key 'targets' must be a non-empty list")
        config.targets = [_parse_config_target(entry) for entry in entries]
    return config


# ---------------------------------------------------------------------------
# History (SQLite)
# ---------------------------------------------------------------------------

_HISTORY_SCHEMA = """
CREATE TABLE IF NOT EXISTS checks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target TEXT NOT NULL,
    host TEXT NOT NULL,
    port INTEGER NOT NULL,
    status TEXT NOT NULL,
    latency_ms REAL,
    checked_at TEXT NOT NULL,
    error TEXT
)
"""


def record_results(db_path: str | Path, results: list[CheckResult]) -> None:
    path = Path(db_path)
    if path.parent != Path(""):
        path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(path) as conn:
        conn.execute(_HISTORY_SCHEMA)
        conn.executemany(
            "INSERT INTO checks (target, host, port, status, latency_ms, checked_at, error)"
            " VALUES (?, ?, ?, ?, ?, ?, ?)",
            [
                (r.name, r.host, r.port, r.status, r.latency_ms, r.checked_at, r.error)
                for r in results
            ],
        )


def fetch_recent(db_path: str | Path, limit: int = 20) -> list[dict]:
    with sqlite3.connect(db_path) as conn:
        conn.row_factory = sqlite3.Row
        conn.execute(_HISTORY_SCHEMA)
        rows = conn.execute(
            "SELECT target, host, port, status, latency_ms, checked_at, error"
            " FROM checks ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()
    return [dict(row) for row in rows]


def uptime_by_target(db_path: str | Path) -> list[dict]:
    """Per-target counts and uptime %; a target counts as available when up or slow."""
    with sqlite3.connect(db_path) as conn:
        conn.row_factory = sqlite3.Row
        conn.execute(_HISTORY_SCHEMA)
        rows = conn.execute(
            """
            SELECT target,
                   COUNT(*) AS total,
                   SUM(status = 'up') AS up,
                   SUM(status = 'slow') AS slow,
                   SUM(status = 'down') AS down
            FROM checks GROUP BY target ORDER BY target
            """
        ).fetchall()
    report = []
    for row in rows:
        total = row["total"]
        available = (row["up"] or 0) + (row["slow"] or 0)
        report.append(
            {
                "target": row["target"],
                "total": total,
                "up": row["up"] or 0,
                "slow": row["slow"] or 0,
                "down": row["down"] or 0,
                "uptime_pct": round(available / total * 100, 2) if total else 0.0,
            }
        )
    return report


def history_report(db_path: str | Path, limit: int = 20) -> dict:
    return {"uptime": uptime_by_target(db_path), "recent": fetch_recent(db_path, limit)}


# ---------------------------------------------------------------------------
# Alerting (webhook)
# ---------------------------------------------------------------------------


def summary_dict(results: list[CheckResult]) -> dict:
    counts = {status: sum(r.status == status for r in results) for status in ("up", "slow", "down")}
    total = len(results)
    available = counts["up"] + counts["slow"]
    return {
        "total": total,
        **counts,
        "health_pct": round(available / total * 100, 1) if total else 0.0,
    }


def build_webhook_payload(results: list[CheckResult]) -> dict:
    """Alert payload containing only the targets that need attention (slow/down)."""
    return {
        "event": "infrapulse.alert",
        "checked_at": _now_iso(),
        "summary": summary_dict(results),
        "alerts": [r.to_dict() for r in results if r.status in ("slow", "down")],
    }


def send_webhook(url: str, payload: dict, timeout: float = 5.0) -> bool:
    """POST the payload as JSON. Returns True on a 2xx response; never raises."""
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return 200 <= response.status < 300
    except Exception:
        return False


def maybe_alert(webhook_url: str | None, results: list[CheckResult]) -> bool:
    """Send an alert when a webhook is configured and a target is slow/down."""
    if not webhook_url:
        return False
    payload = build_webhook_payload(results)
    if not payload["alerts"]:
        return False
    if send_webhook(webhook_url, payload):
        return True
    print("warning: webhook alert could not be delivered", file=sys.stderr)
    return False


# ---------------------------------------------------------------------------
# Output
# ---------------------------------------------------------------------------


def exit_code_for(results: list[CheckResult]) -> int:
    """0 when every target is up; 1 when any target is slow or down."""
    return 0 if all(r.status == "up" for r in results) else 1


def render(results: list[CheckResult]) -> int:
    width = max(len(result.name) for result in results)
    print("InfraPulse · TCP service health check")
    print("=" * 72)
    print(f"{'SERVICE':<{width}}  {'STATUS':<6}  {'LATENCY':>9}  ENDPOINT")
    print("-" * 72)
    for result in results:
        latency = f"{result.latency_ms:7.1f} ms" if result.latency_ms is not None else "    n/a"
        print(
            f"{result.name:<{width}}  {result.status.upper():<6}  {latency:>9}  "
            f"{result.host}:{result.port} · {result.detail}"
        )
    summary = summary_dict(results)
    print("-" * 72)
    print(
        f"SUMMARY  {summary['up'] + summary['slow']}/{summary['total']} services available "
        f"({summary['up']} up, {summary['slow']} slow, {summary['down']} down) "
        f"· health {summary['health_pct']:.1f}%"
    )
    return exit_code_for(results)


def render_history(report: dict) -> None:
    print("InfraPulse · check history")
    print("=" * 72)
    if not report["uptime"]:
        print("No checks recorded yet.")
        return
    print("UPTIME BY TARGET  (available = up + slow)")
    print(f"{'TARGET':<20}  {'CHECKS':>6}  {'UP':>4}  {'SLOW':>4}  {'DOWN':>4}  {'UPTIME':>7}")
    for row in report["uptime"]:
        print(
            f"{row['target']:<20}  {row['total']:>6}  {row['up']:>4}  {row['slow']:>4}  "
            f"{row['down']:>4}  {row['uptime_pct']:>6.1f}%"
        )
    print("-" * 72)
    print("RECENT CHECKS")
    for row in report["recent"]:
        latency = f"{row['latency_ms']:.1f} ms" if row["latency_ms"] is not None else "n/a"
        line = (
            f"{row['checked_at']}  {row['target']:<20}  {row['status'].upper():<5}  "
            f"{latency:>9}  {row['host']}:{row['port']}"
        )
        if row["error"]:
            line += f" · {row['error']}"
        print(line)


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="infrapulse",
        description="Check TCP service availability and latency. "
        "Use the 'history' subcommand (or --history) to review recorded checks.",
    )
    parser.add_argument(
        "--target",
        action="append",
        type=parse_target,
        metavar="NAME=HOST:PORT",
        help="service endpoint; repeat for multiple services (overrides config targets)",
    )
    parser.add_argument("--timeout", type=float, default=None, help="connection timeout in seconds (default: 2.0)")
    parser.add_argument("--config", metavar="PATH", help="JSON or TOML config file")
    parser.add_argument("--json", action="store_true", dest="json_output", help="print machine-readable JSON")
    parser.add_argument(
        "--slow-threshold-ms",
        type=float,
        default=None,
        metavar="MS",
        help=f"latency above this is 'slow' (default: {DEFAULT_SLOW_THRESHOLD_MS:.0f})",
    )
    parser.add_argument(
        "--history-db",
        metavar="PATH",
        help="SQLite file to record checks in (history is off unless set here or in config)",
    )
    parser.add_argument(
        "--webhook-url",
        metavar="URL",
        help=f"POST an alert when a target is slow/down (or set {WEBHOOK_ENV_VAR})",
    )
    parser.add_argument(
        "--history",
        action="store_true",
        help="show recorded history and uptime instead of running checks",
    )
    parser.add_argument(
        "--history-limit",
        "--limit",
        type=int,
        default=20,
        metavar="N",
        help="recent checks to show in history mode (default: 20)",
    )
    return parser


def _first_not_none(*values):
    for value in values:
        if value is not None:
            return value
    return None


def main(argv: list[str] | None = None) -> int:
    args_list = list(sys.argv[1:] if argv is None else argv)
    if args_list and args_list[0] == "history":
        args_list = ["--history", *args_list[1:]]

    parser = build_parser()
    args = parser.parse_args(args_list)
    if args.timeout is not None and args.timeout <= 0:
        parser.error("--timeout must be greater than zero")
    if args.slow_threshold_ms is not None and args.slow_threshold_ms <= 0:
        parser.error("--slow-threshold-ms must be greater than zero")
    if args.history_limit <= 0:
        parser.error("--history-limit must be greater than zero")

    config = Config()
    if args.config:
        try:
            config = load_config(args.config)
        except ConfigError as exc:
            print(f"error: {exc}", file=sys.stderr)
            return 2

    history_db = _first_not_none(args.history_db, config.history_db)

    if args.history:
        if not history_db:
            print("error: history needs --history-db PATH or history_db in the config file", file=sys.stderr)
            return 2
        if not Path(history_db).exists():
            print(f"error: history database not found: {history_db}", file=sys.stderr)
            return 2
        try:
            report = history_report(history_db, args.history_limit)
        except sqlite3.Error as exc:
            print(f"error: cannot read history database {history_db}: {exc}", file=sys.stderr)
            return 2
        if args.json_output:
            print(json.dumps(report, indent=2))
        else:
            render_history(report)
        return 0

    timeout = _first_not_none(args.timeout, config.timeout, DEFAULT_TIMEOUT)
    slow_threshold_ms = _first_not_none(
        args.slow_threshold_ms, config.slow_threshold_ms, DEFAULT_SLOW_THRESHOLD_MS
    )
    targets = args.target or config.targets or list(DEFAULT_TARGETS)
    webhook_url = _first_not_none(args.webhook_url, os.environ.get(WEBHOOK_ENV_VAR) or None, config.webhook_url)

    results = [check_service(name, host, port, timeout, slow_threshold_ms) for name, host, port in targets]

    if history_db:
        try:
            record_results(history_db, results)
        except (sqlite3.Error, OSError) as exc:
            print(f"warning: could not record history in {history_db}: {exc}", file=sys.stderr)

    maybe_alert(webhook_url, results)

    if args.json_output:
        print(
            json.dumps(
                {
                    "checked_at": _now_iso(),
                    "summary": summary_dict(results),
                    "results": [result.to_dict() for result in results],
                },
                indent=2,
            )
        )
        return exit_code_for(results)
    return render(results)


if __name__ == "__main__":
    raise SystemExit(main())
