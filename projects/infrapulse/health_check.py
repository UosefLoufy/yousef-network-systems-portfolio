#!/usr/bin/env python3
"""Small, dependency-free TCP service health checker for the InfraPulse portfolio demo."""

from __future__ import annotations

import argparse
import socket
import time
from dataclasses import dataclass


@dataclass(frozen=True)
class CheckResult:
    name: str
    host: str
    port: int
    status: str
    latency_ms: float | None
    detail: str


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


def check_service(name: str, host: str, port: int, timeout: float) -> CheckResult:
    started = time.perf_counter()
    try:
        with socket.create_connection((host, port), timeout=timeout):
            latency_ms = (time.perf_counter() - started) * 1000
            return CheckResult(name, host, port, "UP", latency_ms, "TCP connection accepted")
    except socket.timeout:
        return CheckResult(name, host, port, "DOWN", None, f"timeout after {timeout:.1f}s")
    except OSError as exc:
        return CheckResult(name, host, port, "DOWN", None, str(exc))


def render(results: list[CheckResult]) -> int:
    width = max(len(result.name) for result in results)
    print("InfraPulse · TCP service health check")
    print("=" * 72)
    print(f"{'SERVICE':<{width}}  {'STATUS':<6}  {'LATENCY':>9}  ENDPOINT")
    print("-" * 72)
    for result in results:
        latency = f"{result.latency_ms:7.1f} ms" if result.latency_ms is not None else "    n/a"
        print(f"{result.name:<{width}}  {result.status:<6}  {latency:>9}  {result.host}:{result.port} · {result.detail}")
    up = sum(result.status == "UP" for result in results)
    total = len(results)
    health = (up / total) * 100
    print("-" * 72)
    print(f"SUMMARY  {up}/{total} services available · health {health:.1f}%")
    return 0 if up == total else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="Check TCP service availability and latency.")
    parser.add_argument(
        "--target",
        action="append",
        type=parse_target,
        metavar="NAME=HOST:PORT",
        help="service endpoint; repeat for multiple services",
    )
    parser.add_argument("--timeout", type=float, default=2.0, help="connection timeout in seconds (default: 2.0)")
    args = parser.parse_args()
    if args.timeout <= 0:
        parser.error("--timeout must be greater than zero")

    targets = args.target or [
        ("dns", "1.1.1.1", 53),
        ("https", "example.com", 443),
    ]
    results = [check_service(name, host, port, args.timeout) for name, host, port in targets]
    return render(results)


if __name__ == "__main__":
    raise SystemExit(main())
