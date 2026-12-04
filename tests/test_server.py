import functools, json, pathlib, sys, threading, unittest, urllib.error, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from harness import server


class Quiet(server.Handler):
    def log_message(self, *args):
        pass


class ServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = server.make_server(0)
        cls.httpd.RequestHandlerClass = functools.partial(Quiet, directory=str(ROOT))
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()
        cls.base = f"http://127.0.0.1:{cls.httpd.server_address[1]}"

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def code(self, path, headers=None):
        try:
            with urllib.request.urlopen(urllib.request.Request(self.base + path, headers=headers or {})) as r:
                return r.status
        except urllib.error.HTTPError as e:
            return e.code

    def test_app_and_data_are_served(self):
        for path in ("/", "/app/index.html", "/data/connectors.json", "/config/app.config.json"):
            self.assertEqual(self.code(path), 200, path)

    def test_private_files_are_never_served(self):
        for path in ("/.env", "/.env.example", "/.git/config", "/app/../.env.example", "/app/%2e%2e/.env.example",
                     "/data/%2e%2e%2fCLAUDE.md", "/CLAUDE.md", "/harness/server.py", "/app/", "/config/other.json"):
            self.assertEqual(self.code(path), 404, path)

    def test_other_host_names_are_refused(self):
        self.assertEqual(self.code("/api/connectors", {"Host": "example.com"}), 403)

    def test_status_lists_every_connector_and_nothing_secret(self):
        with urllib.request.urlopen(self.base + "/api/connectors") as r:
            rows = json.loads(r.read())
        records = json.loads((ROOT / "data" / "connectors.json").read_text())["records"]
        self.assertEqual([x["id"] for x in rows], [x["id"] for x in records])
        for row in rows:
            self.assertEqual(set(row), {"id", "status", "connected", "last_checked"})
            self.assertFalse(row["connected"])


if __name__ == "__main__":
    unittest.main()
