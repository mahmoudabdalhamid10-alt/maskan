import pytest

from src import prompt


def test_prompt_names_the_room_and_style():
    p = prompt.build("living room", "japandi", "morning", ["oak", "linen"])
    text = p["prompt"].lower()
    for token in ("living room", "japandi", "morning", "oak", "linen", "camera"):
        assert token in text


def test_unknown_values_rejected():
    with pytest.raises(ValueError):
        prompt.build("garage", "japandi", "morning")
    with pytest.raises(ValueError):
        prompt.build("bedroom", "brutalist", "morning")
    with pytest.raises(ValueError):
        prompt.build("bedroom", "japandi", "midnight")


def test_unknown_materials_dropped():
    p = prompt.build("kitchen", "warm minimal", "evening", ["oak", "unobtainium"])
    assert p["spec"]["materials"] == ["oak"]


def test_layout_guard_toggle():
    keep = prompt.build("office", "industrial", "overcast", keep_layout=True)["prompt"]
    free = prompt.build("office", "industrial", "overcast", keep_layout=False)["prompt"]
    assert "keep the architecture" in keep.lower()
    assert "keep the architecture" not in free.lower()


def test_variants_are_distinct():
    v = prompt.variants("bedroom", "desert", "afternoon", 3)
    assert len(v) == 3
    assert len({x["prompt"] for x in v}) == 3
    assert v[0]["spec"]["materials"] != v[1]["spec"]["materials"]
