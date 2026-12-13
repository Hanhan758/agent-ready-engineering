#!/usr/bin/env python3
"""Check the engineering baseline, not the truth of its claims."""
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
EXPECTED={*(f"F{i}" for i in range(1,7)),*(f"RQ{i}" for i in range(1,7)),"D02-R1","B02-O1"}
def require(condition,message):
    if not condition: raise ValueError(message)
def validate(ledger,root=ROOT):
    require(ledger.get("schema")=="are.methodology-baseline.v1","schema")
    require(ledger.get("version")=="0.1.0" and ledger.get("language")=="en","version/language")
    require(ledger.get("status")=="WORKING_DRAFT" and ledger.get("scientific_validation") is False,"no promotion")
    rows=ledger.get("claims",[])
    require(len(rows)==len(EXPECTED) and {r["id"] for r in rows}==EXPECTED,"claim IDs")
    for r in rows:
        i=r["id"]
        kind="CONDITIONAL" if i.startswith("F") else "HYPOTHESIS" if i.startswith("RQ") else "RECOMMENDATION" if i=="D02-R1" else "OBSERVATION"
        status="CANDIDATE" if kind=="HYPOTHESIS" else "OBSERVED_DOCUMENTATION" if kind=="OBSERVATION" else "WORKING_DRAFT"
        require(r["kind"]==kind and r["status"]==status,"claim kind/status "+i)
        for field in ("claim","assumptions","counterexample","observable_implication","review_owner","review_disposition","source"):
            require(isinstance(r.get(field),str) and bool(r[field].strip()),i+" missing "+field)
        require(r["review_disposition"]=="NOT_REVIEWED","review promotion requires new revision")
        path=Path(r["source"])
        require(not path.is_absolute() and ".." not in path.parts and (root/path).is_file(),"source "+i)
        expected_prefix={"CONDITIONAL":"specification/01-foundations/ARE-S02","HYPOTHESIS":"specification/03-assessment/ARE-S07","RECOMMENDATION":"adoption/ARE-D02","OBSERVATION":"benchmark/failure-detection/v02/README"}[kind]
        require(r["source"].startswith(expected_prefix),"wrong source "+i)
    return {"status":"BASELINE_STRUCTURE_PASS","claims":len(rows),"scientific_validation":False}
def main():
    try: print(json.dumps(validate(json.loads((ROOT/"adoption/methodology-baseline.json").read_text()))))
    except (ValueError,KeyError,TypeError,OSError) as e:
        print(json.dumps({"status":"BASELINE_STRUCTURE_FAIL","error":str(e)}),file=sys.stderr);return 1
    return 0
if __name__=="__main__": raise SystemExit(main())
