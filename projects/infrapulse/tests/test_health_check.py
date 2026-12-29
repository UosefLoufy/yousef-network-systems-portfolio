"""Unit tests for InfraPulse. Standard library only; no network access needed."""

import argparse
import io
import json
import os
import socket
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import health_check as hc


def make_result(name="web", status="up", latency_ms=12.0, error=None):
    return hc.CheckResult(name, "127.0.0.1", 8080, status, latency_ms, "detail", error=error)


class ParseTargetTests(unittest.TestCase):
    def test_valid_target(self):
        self.assertEqual(hc.parse_target("web=example.com:443"), ("web", "example.com", 443))

    def test_ipv6_host(self):
        self.assertEqual(hc.parse_target("local=[::1]:8080"), ("local", "[::1]", 8080))

    def test_invalid_targets(self):
        for value in ["web", "web=example.com", "web=example.com:https", "=example.com:443",
                      "web=:443", "web=example.com:0", "web=example.com:65536"]:
            with self.subTest(value=value), self.assertRaises(argparse.ArgumentTypeError):
                hc.parse_target(value)


class ClassifyTests(unittest.TestCase):
    def test_thresholds(self):
        self.assertEqual(hc.classify(100.0, 500.0), "up")
        self.assertEqual(hc.classify(500.0, 500.0), "up")  # at threshold is still up
        self.assertEqual(hc.classify(500.1, 500.0), "slow")
        self.assertEqual(hc.classify(None, 500.0), "down")
        self.assertEqual(hc.classify(10.0, 500.0, error="refused"), "down")


class CheckServiceTests(unittest.TestCase):
    def test_up_with_mocked_socket(self):
        with mock.patch.object(hc.socket, "create_connection") as connect, \
                mock.patch.object(hc.time, "perf_counter", side_effect=[0.0, 0.01]):
            result = hc.check_service("web", "127.0.0.1", 8080, timeout=1.0)
        connect.assert_called_once_with(("127.0.0.1", 8080), timeout=1.0)
        self.assertEqual(result.status, "up")
        self.assertAlmostEqual(result.latency_ms, 10.0)
        self.assertIsNone(result.error)

    def test_slow_with_mocked_socket(self):
        with mock.patch.object(hc.socket, "create_connection"), \
                mock.patch.object(hc.time, "perf_counter", side_effect=[0.0, 0.9]):
            result = hc.check_service("web", "127.0.0.1", 8080, timeout=2.0, slow_threshold_ms=500)
        self.assertEqual(result.status, "slow")
        self.assertAlmostEqual(result.latency_ms, 900.0)

    def test_down_on_connection_error(self):
        with mock.patch.object(hc.socket, "create_connection", side_effect=OSError("Connection refused")):
            result = hc.check_service("web", "127.0.0.1", 8080, timeout=1.0)
        self.assertEqual(result.status, "down")
        self.assertIsNone(result.latency_ms)
        self.assertEqual(result.error, "Connection refused")

    def test_down_on_timeout(self):
        with mock.patch.object(hc.socket, "create_connection", side_effect=socket.timeout()):
            result = hc.check_service("web", "127.0.0.1", 8080, timeout=1.5)
        self.assertEqual(result.status, "down")
        self.assertIn("timeout after 1.5s", result.error)

    def test_real_localhost_listener_is_up(self):
        with socket.socket() as listener:
            listener.bind(("127.0.0.1", 0))
            listener.listen(1)
            port = listener.getsockname()[1]
            result = hc.check_service("local", "127.0.0.1", port, timeout=2.0)
        self.assertEqual(result.status, "up")
        self.assertIsNotNone(result.latency_ms)

    def test_real_closed_port_is_down(self):
        with socket.socket() as probe:
            probe.bind(("127.0.0.1", 0))
            port = probe.getsockname()[1]
        result = hc.check_service("closed", "127.0.0.1", port, timeout=2.0)
        self.assertEqual(result.status, "down")
        self.assertIsNotNone(result.error)


class ConfigTests(unittest.TestCase):
    def write_config(self, directory, name, content):
        path = Path(directory) / name
        path.write_text(content, encoding="utf-8")
        return path

    def test_load_json_config(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = self.write_config(tmp, "infrapulse.json", json.dumps({
                "timeout": 1.5,
                "slow_threshold_ms": 250,
                "history_db": "history.db",
                "webhook_url": "https://hooks.example.net/alert",
                "targets": [
                    {"name": "dns", "host": "1.1.1.1", "port": 53},
                    "https=example.com:443",
                ],
            }))
            config = hc.load_config(path)
        self.assertEqual(config.timeout, 1.5)
        self.assertEqual(config.slow_threshold_ms, 250.0)
        self.assertEqual(config.history_db, "history.db")
        self.assertEqual(config.webhook_url, "https://hooks.example.net/alert")
        self.assertEqual(config.targets, [("dns", "1.1.1.1", 53), ("https", "example.com", 443)])

    def test_load_toml_config_with_thresholds_table(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = self.write_config(tmp, "infrapulse.toml", """
timeout = 3.0
history_db = "history.db"

[thresholds]
slow_ms = 750

[[targets]]
name = "dns"
host = "1.1.1.1"
port = 53
""")
            config = hc.load_config(path)
        self.assertEqual(config.timeout, 3.0)
        self.assertEqual(config.slow_threshold_ms, 750.0)
        self.assertEqual(config.targets, [("dns", "1.1.1.1", 53)])

    def test_empty_webhook_url_disables_alerting(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = self.write_config(tmp, "c.json", '{"webhook_url": ""}')
            self.assertIsNone(hc.load_config(path).webhook_url)

    def test_invalid_configs_raise_config_error(self):
        cases = {
            "c.yaml": "timeout: 1",
            "bad.json": "{not json",
            "unknown.json": '{"nope": 1}',
            "badport.json": '{"targets": [{"name": "x", "host": "h", "port": 70000}]}',
            "badtimeout.json": '{"timeout": -1}',
            "emptytargets.json": '{"targets": []}',
        }
        with tempfile.TemporaryDirectory() as tmp:
            for name, content in cases.items():
                with self.subTest(name=name), self.assertRaises(hc.ConfigError):
                    hc.load_config(self.write_config(tmp, name, content))
            with self.assertRaises(hc.ConfigError):
                hc.load_config(Path(tmp) / "missing.json")


class HistoryTests(unittest.TestCase):
    def test_record_read_and_uptime(self):
        with tempfile.TemporaryDirectory() as tmp:
            db = Path(tmp) / "nested" / "history.db"
            hc.record_results(db, [
                make_result("web", "up", 10.0),
                make_result("web", "slow", 900.0),
                make_result("web", "down", None, "Connection refused"),
                make_result("web", "up", 20.0),
                make_result("dns", "up", 5.0),
            ])
            recent = hc.fetch_recent(db, limit=2)
            self.assertEqual(len(recent), 2)
            self.assertEqual(recent[0]["target"], "dns")  # newest first

            uptime = {row["target"]: row for row in hc.uptime_by_target(db)}
            self.assertEqual(uptime["web"]["total"], 4)
            self.assertEqual((uptime["web"]["up"], uptime["web"]["slow"], uptime["web"]["down"]), (2, 1, 1))
            self.assertEqual(uptime["web"]["uptime_pct"], 75.0)  # slow still counts as available
            self.assertEqual(uptime["dns"]["uptime_pct"], 100.0)

    def test_history_report_shape(self):
        with tempfile.TemporaryDirectory() as tmp:
            db = Path(tmp) / "history.db"
            hc.record_results(db, [make_result()])
            report = hc.history_report(db)
            self.assertEqual(set(report), {"uptime", "recent"})
            self.assertEqual(report["recent"][0]["status"], "up")


class WebhookTests(unittest.TestCase):
    def test_payload_contains_only_alerts(self):
        payload = hc.build_webhook_payload([
            make_result("web", "up", 10.0),
            make_result("api", "slow", 900.0),
            make_result("db", "down", None, "Connection refused"),
        ])
        self.assertEqual(payload["event"], "infrapulse.alert")
        self.assertEqual([a["target"] for a in payload["alerts"]], ["api", "db"])
        self.assertEqual(payload["summary"], {"total": 3, "up": 1, "slow": 1, "down": 1, "health_pct": 66.7})

    def test_send_webhook_posts_json(self):
        response = mock.MagicMock()
        response.status = 204
        response.__enter__.return_value = response
        with mock.patch.object(hc.urllib.request, "urlopen", return_value=response) as urlopen:
            sent = hc.send_webhook("https://hooks.example.net/alert", {"event": "x"})
        self.assertTrue(sent)
        request = urlopen.call_args.args[0]
        self.assertEqual(request.full_url, "https://hooks.example.net/alert")
        self.assertEqual(request.get_method(), "POST")
        self.assertEqual(json.loads(request.data), {"event": "x"})
        self.assertEqual(request.headers["Content-type"], "application/json")

    def test_send_webhook_failure_returns_false(self):
        with mock.patch.object(hc.urllib.request, "urlopen", side_effect=OSError("no route")):
            self.assertFalse(hc.send_webhook("https://hooks.example.net/alert", {}))

    def test_maybe_alert_skips_when_all_up_or_no_url(self):
        with mock.patch.object(hc, "send_webhook") as send:
            self.assertFalse(hc.maybe_alert("https://hooks.example.net/a", [make_result()]))
            self.assertFalse(hc.maybe_alert(None, [make_result(status="down", latency_ms=None, error="x")]))
        send.assert_not_called()


class CliTests(unittest.TestCase):
    def run_main(self, argv, results=None, env=None):
        stdout, stderr = io.StringIO(), io.StringIO()
        clean_env = {hc.WEBHOOK_ENV_VAR: "", **(env or {})}
        patches = [mock.patch.dict(os.environ, clean_env, clear=False)]
        if results is not None:
            patches.append(mock.patch.object(hc, "check_service", side_effect=results))
        for patcher in patches:
            patcher.start()
        try:
            with redirect_stdout(stdout), redirect_stderr(stderr):
                code = hc.main(argv)
        finally:
            for patcher in patches:
                patcher.stop()
        return code, stdout.getvalue(), stderr.getvalue()

    def test_json_output_shape_and_exit_zero(self):
        code, out, _ = self.run_main(
            ["--target", "web=127.0.0.1:8080", "--json"], results=[make_result()])
        self.assertEqual(code, 0)
        payload = json.loads(out)
        self.assertEqual(payload["summary"]["up"], 1)
        (result,) = payload["results"]
        self.assertEqual(
            set(result), {"target", "host", "port", "status", "latency_ms", "checked_at", "error"})
        self.assertEqual(result["status"], "up")
        self.assertIsNone(result["error"])

    def test_exit_one_for_slow_and_down(self):
        for status, latency, error in [("slow", 900.0, None), ("down", None, "refused")]:
            with self.subTest(status=status):
                code, _, _ = self.run_main(
                    ["--target", "web=127.0.0.1:8080"],
                    results=[make_result(status=status, latency_ms=latency, error=error)])
                self.assertEqual(code, 1)

    def test_cli_overrides_config(self):
        with tempfile.TemporaryDirectory() as tmp:
            config_path = Path(tmp) / "infrapulse.json"
            config_path.write_text(json.dumps({
                "timeout": 9.0,
                "slow_threshold_ms": 100,
                "targets": [{"name": "from-config", "host": "10.0.0.1", "port": 22}],
            }), encoding="utf-8")
            seen = []

            def fake_check(name, host, port, timeout, slow_threshold_ms):
                seen.append((name, host, port, timeout, slow_threshold_ms))
                return make_result(name)

            with mock.patch.object(hc, "check_service", side_effect=fake_check), \
                    redirect_stdout(io.StringIO()):
                code = hc.main(["--config", str(config_path), "--target", "cli=127.0.0.1:80",
                                "--timeout", "1.25"])
            self.assertEqual(code, 0)
            self.assertEqual(seen, [("cli", "127.0.0.1", 80, 1.25, 100.0)])

    def test_config_targets_used_without_cli_targets(self):
        with tempfile.TemporaryDirectory() as tmp:
            config_path = Path(tmp) / "infrapulse.json"
            config_path.write_text(
                '{"targets": [{"name": "dns", "host": "1.1.1.1", "port": 53}]}', encoding="utf-8")
            code, out, _ = self.run_main(
                ["--config", str(config_path), "--json"], results=[make_result("dns")])
            self.assertEqual(code, 0)
            self.assertEqual(json.loads(out)["results"][0]["target"], "dns")

    def test_bad_config_path_returns_exit_two(self):
        code, _, err = self.run_main(["--config", "/nonexistent/infrapulse.json"])
        self.assertEqual(code, 2)
        self.assertIn("error:", err)

    def test_history_recorded_only_when_configured(self):
        with tempfile.TemporaryDirectory() as tmp:
            db = Path(tmp) / "history.db"
            code, _, _ = self.run_main(
                ["--target", "web=127.0.0.1:8080", "--history-db", str(db)],
                results=[make_result()])
            self.assertEqual(code, 0)
            self.assertTrue(db.exists())
            self.assertEqual(len(hc.fetch_recent(db)), 1)

    def test_history_subcommand_and_flag(self):
        with tempfile.TemporaryDirectory() as tmp:
            db = Path(tmp) / "history.db"
            hc.record_results(db, [make_result(), make_result(status="down", latency_ms=None, error="x")])
            for argv in (["history", "--history-db", str(db)], ["--history", "--history-db", str(db)]):
                with self.subTest(argv=argv):
                    code, out, _ = self.run_main(argv)
                    self.assertEqual(code, 0)
                    self.assertIn("UPTIME BY TARGET", out)
                    self.assertIn("50.0%", out)
            code, out, _ = self.run_main(["history", "--history-db", str(db), "--json"])
            self.assertEqual(code, 0)
            self.assertEqual(json.loads(out)["uptime"][0]["uptime_pct"], 50.0)

    def test_history_without_db_returns_exit_two(self):
        code, _, err = self.run_main(["history"])
        self.assertEqual(code, 2)
        self.assertIn("--history-db", err)

    def test_env_webhook_used_and_failure_does_not_crash(self):
        with mock.patch.object(hc, "send_webhook", return_value=False) as send:
            code, _, err = self.run_main(
                ["--target", "web=127.0.0.1:8080"],
                results=[make_result(status="down", latency_ms=None, error="refused")],
                env={hc.WEBHOOK_ENV_VAR: "https://hooks.example.net/from-env"})
        self.assertEqual(code, 1)  # health exit code, not a crash
        self.assertEqual(send.call_args.args[0], "https://hooks.example.net/from-env")
        self.assertIn("warning:", err)


if __name__ == "__main__":
    unittest.main()
