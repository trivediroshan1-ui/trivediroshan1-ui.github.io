"""All cases, and how they are counted. Don't read this before you lock your guesses."""
import json, sys
import cases_a, cases_b, cases_c, cases_d, cases_e, cases_f
from common import ABC

LIST = {}
for module in (cases_a, cases_b, cases_c, cases_d, cases_e, cases_f):
    LIST.update({n: getattr(module, n) for n in dir(module) if n.startswith("nx") and n[2:].isdigit()})
SETTINGS = {n: list(ABC) for n in sorted(LIST)}
SETTINGS.update(nx20=cases_a.BUTTONS, nx28=cases_b.HOLDERS, nx32=cases_c.REVIEWS, nx35=cases_c.DOORS, nx40=cases_c.NOISE, nx42=cases_e.WAYS, nx48=cases_f.WAYS)
ONE_NUMBER = ("nx24", "nx29", "nx35", "nx36", "nx40")
ROWS = {}
for n in SETTINGS:
    name = "NX-" + n[2:]
    ROWS.update({name: (n, "value")} if n in ONE_NUMBER else {name + "a": (n, "value"), name + "b": (n, "value2")})
MINUTES = {"nx20": 2, "nx21": 2, "nx22": 2, "nx23": 6, "nx24": 3, "nx25": 2, "nx26": 5, "nx27": 1, "nx28": 1, "nx29": 1, "nx30": 1, "nx31": 3,
           "nx32": 1, "nx33": 1, "nx34": 1, "nx35": 1, "nx36": 3, "nx37": 1, "nx38": 3, "nx39": 5, "nx40": 1, "nx41": 2, "nx42": 2, "nx43": 2, "nx44": 1, "nx45": 2, "nx46": 1, "nx48": 1}
# how far off a guess may be and still count. Written down before anybody guessed
CLOSE = {"NX-21a": 3, "NX-23a": 15, "NX-24": 5, "NX-25b": 5, "NX-26a": 15, "NX-26b": 15, "NX-31a": 10, "NX-38b": 10, "NX-39a": 15,
         "NX-42a": 20, "NX-42b": 5}

if __name__ == "__main__":                          # one setting, in a realm of its own
    case, setting = sys.argv[1:3]
    print(json.dumps(next(getattr(m, case + "_one") for m in (cases_a, cases_b, cases_c, cases_d, cases_e, cases_f) if hasattr(m, case + "_one"))(setting)))
