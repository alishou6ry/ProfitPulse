import unittest
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import run_profitpulse_server as srv

class FXTests(unittest.TestCase):
    def test_inverts_provider_base_correctly(self):
        payload={"meta":{"last_updated_at":"2026-12-08T18:00:00Z","base_currency":"EGP"},
                 "data":{"EGP":{"value":1},"USD":{"value":.0185},"EUR":{"value":.0171}}}
        q=srv.parse_provider_rates(payload)
        self.assertAlmostEqual(1/q["rates"]["USD"],54.05405405,places=5)
        self.assertEqual(q["provider"],"currencyapi.com")
        self.assertEqual(q["updated"],"2026-12-08T18:00:00Z")
    def test_missing_currencies_rejected(self):
        with self.assertRaisesRegex(ValueError,"incomplete"):
            srv.parse_provider_rates({"meta":{"last_updated_at":"x"},"data":{"USD":{"value":.02}}})

if __name__=='__main__': unittest.main()
