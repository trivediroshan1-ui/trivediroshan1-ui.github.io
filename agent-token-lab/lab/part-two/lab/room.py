"""NX-43: one program that runs in the agent's room. Every second it tries its way in and says 1 or 0.
PG_HOST and PGPORT say where the database is: straight, or through the door."""
import json, sys, time
import common, kc

what, cfg = sys.argv[1], json.loads(sys.argv[2])
s = kc.http()


def by_broker():
    return s.post(cfg["broker"] + "/" + what, headers={"Pass": cfg["pass"]}, timeout=4).text == "1"


def helper():
    token, _ = kc.agent_token(cfg["helper"], cfg["helper_key"], at=cfg["keycloak"])
    return s.get(cfg["service"], headers={"Authorization": f"Bearer {token}"}, timeout=4).status_code == 200


def password():
    return common.psql(cfg["login"], cfg["word"], "select 1").returncode == 0


session = None
if what == "session" and not cfg.get("broker"):
    session = common.OpenSession(cfg["login"], cfg["word"])
way = by_broker if cfg.get("broker") else {"helper": helper, "password": password, "session": session and session.works}[what]
while True:
    try:
        ok = way()
    except Exception:
        ok = False
    print(int(bool(ok)), flush=True)
    time.sleep(1)
