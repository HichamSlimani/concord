from gltest import get_contract_factory, create_account
from gltest.assertions import tx_execution_succeeded

VERDICTS = ("FORGE", "STRAINED", "REJECT")


def test_pact_consensus():
    factory = get_contract_factory("Concord")
    contract = factory.deploy(args=[])  # deployer becomes owner

    # Two different accounts each found a faction (deterministic writes, no LLM).
    founder_a = create_account()
    rc_a = contract.connect(founder_a).found_faction(
        args=[
            "Aurelian Compact",
            "A maritime trade league that prizes open sea lanes, fair tariffs, and shared harbor defense.",
        ]
    ).transact()
    assert tx_execution_succeeded(rc_a)

    founder_b = create_account()
    rc_b = contract.connect(founder_b).found_faction(
        args=[
            "Verdant Reach",
            "An inland agrarian federation rich in grain and timber that needs safe coastal markets for its surplus.",
        ]
    ).transact()
    assert tx_execution_succeeded(rc_b)

    factions = contract.get_factions(args=[0]).call()
    assert len(factions) == 2
    ids = {f["id"] for f in factions}
    # Resolve which id belongs to each founder so we propose toward the other.
    by_owner = {f["owner"].lower(): f["id"] for f in factions}
    from_id = by_owner[founder_a.address.lower()]
    to_id = by_owner[founder_b.address.lower()]
    assert from_id in ids and to_id in ids and from_id != to_id

    # The AI consensus write: a credible, mutually beneficial alliance.
    rc_pact = contract.connect(founder_a).propose_pact(
        args=[
            to_id,
            "Aurelian Compact guarantees safe coastal shipping and harbor berths for Verdant Reach grain and timber; in exchange Verdant Reach supplies provisions and lumber to the fleet at fixed fair rates.",
        ]
    ).transact()
    assert tx_execution_succeeded(rc_pact)

    stats = contract.get_stats(args=[]).call()
    assert int(stats["factions"]) == 2
    assert int(stats["proposals"]) >= 1

    pacts = contract.get_pacts(args=[0]).call()
    # Every edge written carries a recognized verdict; if FORGE/STRAINED an edge
    # exists. REJECT writes no edge, so only assert shape when present.
    for edge in pacts:
        assert edge["verdict"] in VERDICTS
        assert 0 <= int(edge["strength"]) <= 100
        assert edge["a"] <= edge["b"]

    # A credible mutually-beneficial pact should not be rejected, so an edge
    # should exist. If the arbiter rules REJECT the chronicle still records it.
    if int(stats["pacts"]) > 0:
        assert len(pacts) == int(stats["pacts"])
        assert pacts[0]["verdict"] in ("FORGE", "STRAINED")

    chronicle = contract.get_chronicle(args=[0]).call()
    assert len(chronicle) >= 1
    assert chronicle[0]["verdict"] in VERDICTS
