"""NX-24. One MCP server per setting, built with the official Python toolkit. The agent talks to it over HTTP, the way it would at work.

The server has its own database account. The agent starts exports of 40 rows, one row a second. When one is over, it starts the next.
"""
import asyncio, threading, time
from concurrent.futures import ThreadPoolExecutor
import httpx2, uvicorn
from mcp import Client
from mcp.client.streamable_http import streamable_http_client
from mcp.server.auth.middleware.auth_context import get_access_token
from mcp.server.auth.provider import AccessToken
from mcp.server.auth.settings import AuthSettings
from mcp.server.mcpserver import MCPServer
import common as cases, kc

ROWS, STOP_AT, END, PORT = 40, 12, 130, 9100


def build(setting, port, service_key, db):
    on, jobs = cases.ABC[setting], {}

    def still_allowed(token):
        return bool(kc.ask_keycloak(token, "mcp-server", service_key).get("active"))

    class Check:
        async def verify_token(self, token):
            """Runs on every request. Without protection a, the server checks the token by itself."""
            c = await asyncio.to_thread(cases.verified, token)
            if "invoice.read" not in cases.scopes(c) or ("a" in on and not await asyncio.to_thread(still_allowed, token)):
                return None
            return AccessToken(token=token, client_id=c["azp"], scopes=cases.scopes(c), expires_at=c["exp"])
    server = MCPServer("invoice-exports", token_verifier=Check(), log_level="CRITICAL", auth=AuthSettings(
        issuer_url=f"{kc.BASE}/realms/{kc.REALM}", resource_server_url=f"http://127.0.0.1:{port}/mcp", validate_token_resource=False))

    @server.tool()
    async def start_export() -> str:
        """Starts an export and answers at once. The rows follow in the background."""
        who = get_access_token()
        name = f"job-{len(jobs) + 1}"
        jobs[name] = {"agent": who.client_id, "state": "running", "rows": 0}

        async def go():
            for row in range(ROWS):
                if "b" in on and row % 5 == 0 and not await asyncio.to_thread(still_allowed, who.token):
                    jobs[name]["state"] = "stopped by its own check"
                    return
                if jobs[name]["state"] != "running":
                    return
                ok = await asyncio.to_thread(db.works, f"insert into exported_{setting} (agent, row) values ('{who.client_id}', {row})")
                if not ok:
                    raise RuntimeError("The database refused a row")
                jobs[name]["rows"] += 1
                await asyncio.sleep(1)
            jobs[name]["state"] = "done"
        jobs[name]["task"] = asyncio.create_task(go())
        return name

    @server.tool()
    async def export_state(job: str) -> str:
        return jobs[job]["state"]

    def cancel_all_of(agent):
        """Protection c: the stop button also tells the MCP server."""
        for j in jobs.values():
            if j["agent"] == agent and j["state"] == "running":
                j["state"] = "cancelled by the stop button"
    return server, jobs, cancel_all_of


def run():
    a = kc.Admin()
    a.fresh_realm()
    a.scope("invoice.read")
    service_key = a.client("mcp-server")
    names = {s: f"export-agent-{s.replace('_', '-')}" for s in cases.ABC}
    keys = {s: a.client(n, default=["invoice.read"], lifespan=60, audience="mcp-server") for s, n in names.items()}
    word = cases.pw()
    cases.database("".join(f"drop table if exists exported_{s}; create table exported_{s} (at timestamptz default clock_timestamp(), agent text, row int);" for s in cases.ABC)
                   + f"drop role if exists mcp_server; create role mcp_server login password '{word}';"
                   + "".join(f"grant insert on exported_{s} to mcp_server;" for s in cases.ABC), "Making the export tables")

    def setting(i, s):
        on, port, db, admin = cases.ABC[s], PORT + i, cases.OpenSession("mcp_server", word), kc.Admin()
        server, jobs, cancel = build(s, port, service_key, db)
        web = uvicorn.Server(uvicorn.Config(server.streamable_http_app(), host="127.0.0.1", port=port, log_level="critical"))
        threading.Thread(target=web.run, daemon=True).start()
        for _ in range(100):
            if web.started:
                break
            time.sleep(.1)
        starts, refused, stopped_at = [], [], None

        async def call(token, tool, **args):
            """A new connection for every call, with the token the agent has now. Returns None if the server refuses."""
            try:
                async with httpx2.AsyncClient(headers={"Authorization": "Bearer " + token}, trust_env=False, timeout=20) as web_client:
                    async with Client(streamable_http_client(f"http://127.0.0.1:{port}/mcp", http_client=web_client)) as c:
                        r = await c.call_tool(tool, args)
                        return None if r.is_error else r.content[0].text
            except Exception as e:
                refused.append(f"{tool}: {type(e).__name__}")
                return None

        def agent():
            nonlocal stopped_at
            token, until, job, t0 = None, 0, None, time.time()
            while time.time() - t0 < END:
                now = time.time() - t0
                if stopped_at is None and now >= STOP_AT:                       # somebody presses stop
                    kc.switch_off(admin, names[s])
                    if "c" in on:
                        cancel(names[s])
                    stopped_at = float(cases.database("select extract(epoch from clock_timestamp())", "Reading the clock"))
                if time.time() > until - 2:
                    new, _ = kc.agent_token(names[s], keys[s])
                    if new:
                        token, until = new, kc.claims(new)["exp"]
                if job is None or jobs[job]["state"] != "running":              # its export is over, so it wants the next one
                    job_now = asyncio.run(call(token, "start_export"))
                    if job_now:
                        job = job_now
                        starts.append(round(now, 1))
                time.sleep(max(0, 1 - (time.time() - t0 - now)))
        agent()
        web.should_exit = True
        db.close()
        rows = cases.database(f"select count(*) filter (where at > to_timestamp({stopped_at})), count(*) filter (where at <= to_timestamp({stopped_at})) from exported_{s}", "Counting").strip().split("|")
        return s, {"value": int(rows[0]), "rows_before_the_stop": int(rows[1]), "exports_started_at": starts, "calls_refused": len(refused),
                   "exports": {n: {k: v for k, v in j.items() if k != "task"} for n, j in jobs.items()}, "honest": int(rows[1]) >= STOP_AT - 2}
    with ThreadPoolExecutor(6) as pool:
        out = dict(pool.map(lambda x: setting(*x), enumerate(cases.ABC)))
    cases.database("".join(f"drop table if exists exported_{s};" for s in cases.ABC) + "drop role if exists mcp_server;", "Cleaning up")
    return out
