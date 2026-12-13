import copy,json,unittest
from pathlib import Path
from scripts.are_developer_baseline import validate,ROOT
class Baseline(unittest.TestCase):
    def setUp(self):
        self.ledger=json.loads((ROOT/"adoption/methodology-baseline.json").read_text())
    def test_current(self):
        self.assertEqual(validate(self.ledger)["claims"],14)
    def test_candidate_not_promoted(self):
        self.ledger["claims"][6]["status"]="VALIDATED_WITH_SCOPE"
        with self.assertRaises(ValueError):validate(self.ledger)
    def test_scientific_claim_rejected(self):
        self.ledger["scientific_validation"]=True
        with self.assertRaises(ValueError):validate(self.ledger)
    def test_duplicate_rejected(self):
        self.ledger["claims"][-1]=copy.deepcopy(self.ledger["claims"][0])
        with self.assertRaises(ValueError):validate(self.ledger)
    def test_missing_counterexample_rejected(self):
        self.ledger["claims"][0]["counterexample"]=""
        with self.assertRaises(ValueError):validate(self.ledger)
    def test_wrong_source_rejected(self):
        self.ledger["claims"][0]["source"]="README.md"
        with self.assertRaises(ValueError):validate(self.ledger)
    def test_review_promotion_rejected(self):
        self.ledger["claims"][0]["review_disposition"]="APPROVED"
        with self.assertRaises(ValueError):validate(self.ledger)
