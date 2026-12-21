import datetime as dt
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import sync_daily_allocation as mirror


def source(day="2026-12-21", value="50%"):
    return (f'<section id="free-position"><span data-testid="free-position-value">{value}</span>'
            f'{day} · 12:00 UTC close. BTC at or below its 200-day average</section>')


class MirrorTests(unittest.TestCase):
    def test_boundary_and_data_validation(self):
        now = dt.datetime(2026, 12, 21, 12, tzinfo=dt.timezone.utc)
        self.assertEqual(mirror.extract_public_snapshot(source(), now)['exposure'], 50)
        self.assertIsNone(mirror.extract_public_snapshot(source(), now-dt.timedelta(seconds=1)))
        self.assertIsNone(mirror.extract_public_snapshot(source(value="75%"), now))
        self.assertIsNone(mirror.extract_public_snapshot(source("2026-12-20"), now))
        self.assertIsNone(mirror.extract_public_snapshot(source().replace('free-position','other'), now))

    def test_no_current_reading_fails_without_replacing_files(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(mirror,"ROOT",Path(tmp)), patch.object(mirror,"urlopen") as get:
            files = [Path(tmp) / name for name in ("daily-snapshot.js","daily-allocation.json")]
            for f in files:
                f.write_text("unchanged")
            reply = get.return_value.__enter__.return_value
            reply.geturl.return_value = mirror.SOURCE
            reply.headers.get_content_type.return_value = "text/html"
            reply.read.return_value = b'<html>unavailable</html>'
            with self.assertRaisesRegex(SystemExit, "Could not verify"):
                mirror.sync()
            self.assertEqual([f.read_text() for f in files], ["unchanged"]*2)
