# Session 3b: locked out by your own lock

NX-17. Keycloak needs the vault to start. The vault's key parts are behind a Keycloak sign-in. Then the power goes. Who gets back in?

`./lab.sh run` takes about 12 minutes. It also uses port 8200, for the vault. The dry run has four lines here, and all must end in `ok`.

If something breaks, `./lab.sh logs` shows the last lines. A failed case saves nothing, so you can run it again. If you change anything in `lab/` after you lock, write down what and why in `record/CHANGES.md`. Never change a guess.

All steps and the safety rules are in the [main README](../README.md).
