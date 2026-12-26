# My guesses: agent-token lab, session 3b

Written by Roshan Trivedi before the case ran. Replace every `?` with a whole number, then run `./lab.sh lock`.

"off a" means every control is on except a. "off a+b" means only c is on. Every guess must be exact.

| Case | What is counted | none | all | off a | off b | off c | off a+b |
|---|---|---|---|---|---|---|---|
| NX-17 | outages nobody can get back from without outside help (0 to 4) | 3 | 3 | 3 | 3 | 3 | 4 |

## Facts I may use for guessing

**NX-17 Locked out by your own lock.** Keycloak needs the vault, and the vault needs Keycloak.
- Keycloak reads its database password from the vault every time it starts
- The vault always starts locked. Unlocking it takes two of three key parts
- The key parts are in a document store that opens only for someone signed in to Keycloak
- Vault admins sign in to the vault through Keycloak
- Nobody can sign in to a locked vault

The four outages:
1. Power cut: both stop
2. Power cut, and Keycloak's database password was changed since Keycloak last started
3. Only Keycloak stops, and its own access to the vault has expired. The vault is still running and unlocked
4. Power cut, and Keycloak's access to the vault has expired

The controls:
- a: the key parts are also on paper, with three different people
- b: Keycloak keeps a locked copy of the database password from its last start
- c: an emergency vault account with its own password, which doesn't need Keycloak

The team tries everything it has, again and again, until nothing more changes. "Back" means Keycloak is up, the vault is unlocked, and both can use each other again.

Keycloak, the vault (OpenBao) and the PostgreSQL database are real. The document store, the paper and the recovery team are scripts.

## How I made these guesses

I ticked the outages on cards, and Claude counted them. Claude built and tested the lab, so it knew more than I did. It explained the case and gave no results.

- With no protection, and in the four setups after it, I ticked outages 2, 3 and 4
- With only c on, I ticked all four
