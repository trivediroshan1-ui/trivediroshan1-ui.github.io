"""NX-17 Locked out by your own lock. How many outages can nobody get back from?"""
import secrets, sys
import world as w

SETTINGS = {"none": "", "all": "abc", "off_a": "bc", "off_b": "ac", "off_c": "ab", "off_ab": "c"}   # which controls are on
OUTAGES = ("power cut", "power cut after a password change", "Keycloak stops and its vault access has expired",
           "power cut and Keycloak's vault access has expired")


def break_it(s, outage):
    if "password change" in outage:                    # changed properly, in the database and the vault. Keycloak has not restarted since
        new = secrets.token_hex(16)
        w.must(w.vault("kv/keycloak-db", body={"password": new}, token=s["root"]), "Saving the new password")
        w.set_database_password(new)
    if "expired" in outage:
        w.must(w.vault("auth/approle/role/keycloak/secret-id/destroy", body={"secret_id": s["secret_id"]}, token=s["root"]), "Ending the access")
    w.stop_keycloak()
    if "power cut" in outage:
        w.stop_vault()
        w.start_vault()                                # the machine is back, and the vault starts locked, as it always does


def recover(s, on):
    """The team tries everything it has, again and again, until nothing more changes."""
    steps, tried = [], set()
    for _ in range(6):
        before = len(steps)
        if w.locked():
            parts, source = (s["keys"][:2], "paper") if "a" in on else (w.key_parts_from_store(s), "the document store")
            if parts and w.unlock(parts):
                steps.append(f"vault unlocked with key parts from {source}")
        if not w.locked() and not w.password_from_vault(s):
            admin, how = w.vault_admin_through_keycloak(s), "through Keycloak"
            if not admin and "c" in on:
                admin, how = w.vault_admin_emergency(s), "with the emergency account"
            if admin and w.new_access(s, admin):
                steps.append(f"an admin signed in to the vault {how} and gave Keycloak new access")
        if not w.keycloak_up():
            for source, word in (("the vault", w.password_from_vault(s)), ("its saved copy", s["copy"] if "b" in on else None)):
                if word and word not in tried:
                    tried.add(word)
                    up = w.start_keycloak(word)
                    steps.append(f"Keycloak {'started' if up else 'could not start'} with the password from {source}")
                    if up:
                        break
        if len(steps) == before:
            break
    return w.all_back(s), steps


def small_outages(s):
    """Ordinary days: only one of the two stops. The normal steps must be enough."""
    w.stop_keycloak()
    one, _ = recover(s, "")
    w.stop_vault()
    w.start_vault()
    two, _ = recover(s, "")
    w.ready(s)
    return one, two


def nx17(tell=print):
    s = w.load()
    w.ready(s)
    honest, out = all(small_outages(s)), {}
    for name, on in SETTINGS.items():
        stuck, notes = [], {}
        for outage in OUTAGES:
            break_it(s, outage)
            back, notes[outage] = recover(s, on)
            if not back:
                stuck.append(outage)
            w.ready(s)
            tell(".", end="", flush=True)
        out[name] = {"value": len(stuck), "stuck": stuck, "steps": notes, "honest": honest}
    tell("")
    return out
