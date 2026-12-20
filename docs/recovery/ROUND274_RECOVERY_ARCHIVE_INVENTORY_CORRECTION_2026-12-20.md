# Round274 — recovery archive inventory correction

This file records the independently verified archive inventory correction: an older 121-file Round68 archive exists with SHA-256 `afefadc8106f86a062c9f51cc7fc0dcdb71ee339c024fb593f8c216131b9f511`; it is not the distinct 322-file target with SHA-256 `6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`, which remains missing. The older archive's ZIP CRC passed and its offline suite passed 77 tests with Node 22.16.0. It is not integrated.

The Library also contains eight Round31–38 candidate patch ZIPs. Their verified SHA-256 values are:
- Round31 `cc3cb733fbd487725936b6255c41bbc4de78c859da6f7454506d827506aba947`
- Round32 `3123e39d3e5053006e03d168a3e9a00315584121e91e2f65fbf7ddf5779cfda2`
- Round33 `c3d01a4f486e290e4ce90a9644dd5a9bbc0c610ab828cccf6be4617c29bfb2ff`
- Round34 `9cc6935baf1b62df0f66065e024daab7343ffa1e4cb6dd99484ea5d10c5f1c30`
- Round35 `fd10aeaa63552d0a0c77a31fa33d376eaa63d83ba842925a0977c3bbe410fc34`
- Round36 `818e27d29e13512218ae6e1d7ff2700632a37ce54bcf06c24c7f9d033eafd2db`
- Round37 `002e14c8e8732fc102d86488099082a6864f2cf8b75574ebd8cfc5ad70a8379e`
- Round38 `604b4929c87d02ddd28ade5ce9ea2427ae439f41398ddf959e84a9e8595758ce`

All eight ZIP CRC checks passed. The candidate archives have not been sequentially replayed in this pass. Round38's additive aggregation-stage guard was separately adapted and merged in PR #206; Rounds31–37 remain candidate evidence only. Production remains NO-GO.