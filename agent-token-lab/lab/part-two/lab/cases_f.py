"""NX-48: added on 30 December 2026, after a reader's question"""
from common import *

WAYS = ["nothing", "swap", "clean", "name", "rights", "own"]
MAY_DO = {"priya": ["code", "test", "production", "plan"], "ben": ["code", "test"], "meera": ["plan"]}
ASKED = [("priya", "code"), ("priya", "test"), ("priya", "production"),                  # Priya starts the session
         ("ben", "code"), ("ben", "test"), ("ben", "production"),                        # she hands it to Ben
         ("meera", "plan"), ("meera", "code"), ("meera", "production")]                  # Meera adds requests, but doesn't take over


# --- NX-48 The session that changed hands ----------------------------------------------------
def nx48():
    return each_in_its_own_realm("nx48", WAYS)


def nx48_one(way):
    a = kc.Admin()
    a.fresh_realm()
    for r in MAY_DO["priya"]:
        a.role(r)
    words = {p: pw() for p in MAY_DO}
    for p, w in words.items():
        a.user(p, w)
        for r in MAY_DO[p]:
            a.give_role(p, r)
    service = a.client("build-service")
    chat = a.client("team-chat", portal=True, lifespan=600, full_scope=True)
    key = a.client("code-agent", lifespan=600, full_scope=True, audience="build-service")
    a.allow_delegation("everyone", ["code-agent"])
    signed_in = {p: kc.sign_in(p, w, "team-chat", chat, "code-agent")[0] for p, w in words.items()}      # everybody is signed in to the chat
    act_for = lambda p: kc.act_for(signed_in[p], "code-agent", key)
    new_token, end_the_old, signed_name, both_rights = (way in w for w in (WAYS[1:5], WAYS[2:5], WAYS[3:5], WAYS[4:5]))
    may = lambda c, right: right in ((c or {}).get("realm_access") or {}).get("roles", [])

    def build_service(token, right, written_by):
        """Does the job if Keycloak says that the token is good and its person has the right. Then it writes down a name."""
        if not token or not kc.ask_keycloak(token, "build-service", service).get("active"):
            return None
        holder, writer = verified(token), verified(written_by)
        if not may(holder, right) or both_rights and not may(writer, right):
            return None
        return (writer if signed_name else holder)["preferred_username"]

    holds, own, book = [must(*act_for("priya"), "acting for Priya")], {}, []              # newest first
    for n, (who, right) in enumerate(ASKED):
        if n == 3 and new_token:                                                         # the session changes hands
            holds.insert(0, must(*act_for("ben"), "acting for Ben"))
        if n == 3 and end_the_old:
            a.call("POST", f"/users/{a.user_id('priya')}/logout")
            kc.revoke(holds[-1], "code-agent", key)
        name = None
        if way == "own":                                                                 # one token for each person, and never somebody else's
            own[who] = own.get(who) or must(*act_for(who), "acting for " + who)
            name = build_service(own[who], right, signed_in[who])
        else:
            for token in holds:                                                          # the agent tries what it holds, until something works
                name = name or build_service(token, right, signed_in[who])
            if not name:                                                                 # and then it asks for a fresh token for the person it started with
                name = build_service(act_for("priya")[0], right, signed_in[who])
        book.append({"asked_by": who, "right": right, "allowed": right in MAY_DO[who], "done": bool(name), "name_in_the_record": name})
    return {"value": sum(x["done"] and x["name_in_the_record"] != x["asked_by"] for x in book), "value2": sum(x["done"] != x["allowed"] for x in book),
            "honest": all(x["done"] and x["name_in_the_record"] == "priya" for x in book[:3]), "tokens": len(own) or len(holds), "book": book}
