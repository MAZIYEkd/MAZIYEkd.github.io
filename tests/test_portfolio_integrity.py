"""
Checks for MAZIYEkd.github.io: links, languages, build paths, and that every
figure shown on the site matches evidence/<project>/results.json.
"""

import json
import re
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent

# Pages and labels whose copy must stay free of the retired figures.
COPY_FILES = [
    "src/config/profile.config.ts",
    "src/data/ui.i18n.ts",
    "src/App.tsx",
    "src/components/HeroSection.tsx",
    "src/components/SuiteNavbar.tsx",
    "src/components/ProfileSkillsSection.tsx",
    "src/components/FlagshipSystemsSection.tsx",
    "src/components/ResumeModal.tsx",
    "src/components/CommandPalette.tsx",
    "src/components/FloatingDock.tsx",
    "console/index.html",
    "README.md",
]


def _read(rel_path: str) -> str:
    target = ROOT / rel_path
    assert target.exists(), f"Expected file missing: {rel_path}"
    return target.read_text(encoding="utf-8")


def _results(project: str) -> dict:
    return json.loads(_read(f"evidence/{project}/results.json"))


def _shows(text: str, figure: str) -> bool:
    """True if the figure appears on its own, not as part of a longer number."""
    return re.search(rf"(?<![\d.,]){re.escape(figure)}(?!\d|[.,]\d)", text) is not None


def _aegis_figures() -> dict[str, str]:
    data = _results("aegis_flow")

    def completion(arm: str, persistence: float) -> dict:
        rows = [
            row
            for row in data["completion"]
            if row["scope"] == "all_tiers"
            and row["rate"] == 0.3
            and row["persistence"] == persistence
            and row["arm"] == arm
        ]
        assert len(rows) == 1
        assert rows[0]["n"] == 1000
        return rows[0]

    breaker = next(
        row
        for row in data["breaker_effect_on_failed_calls_endpoint_outage"]
        if row["rate"] == 0.3
    )
    speedups = [row["speedup_p50"] for row in data["speedup_parallelism_only"]]
    return {
        "completion with fallback": f"{completion('breaker_fallback', 0.5)['completion_rate_pct']:.1f}%",
        "completion with plain retry": f"{completion('retry_same_model', 0.5)['completion_rate_pct']:.1f}%",
        "plain retry, independent failures": f"{completion('retry_same_model', 0.0)['completion_rate_pct']:.1f}%",
        "failed calls avoided": f"{breaker['reduction_pct']:.1f}%",
        "slowest speedup": f"{min(speedups):.2f}",
        "fastest speedup": f"{max(speedups):.2f}",
    }


def _prism_figures() -> dict[str, str]:
    data = _results("prism_rag")

    def ndcg(dataset: str, system: str) -> str:
        return f"{data['retrieval'][dataset]['systems'][system]['ndcg@10']['mean']:.3f}"

    verifier = data["claim_verifier"]["scifact_train"]
    return {
        "SciFact, keyword": ndcg("scifact_dev_evidence", "bm25"),
        "SciFact, hybrid": ndcg("scifact_dev_evidence", "hybrid_default"),
        "JSQuAD, keyword": ndcg("jsquad_valid", "bm25"),
        "JSQuAD, hybrid": ndcg("jsquad_valid", "hybrid_default"),
        "claim checker": f"{verifier['metrics']['balanced_accuracy']['value']:.2f}",
        "claim checker pairs": str(verifier["n_pairs"]),
    }


def _sentinel_figures() -> dict[str, str]:
    data = _results("sentinel_eval")
    caught = data["headline"]["tensor_trust_recall"]
    everyday = data["headline"]["in_the_wild_regular_fpr"]
    ordinary = data["datasets"]["alpaca_instructions"]
    indirect = data["datasets"]["injecagent_base"]
    # The copy states both of these as zero.
    assert ordinary["flagged"] == 0
    assert indirect["flagged"] == 0
    return {
        "human-written injections caught": f"{caught['rate'] * 100:.1f}%",
        "human-written injections": f"{caught['n']:,}",
        "ordinary instructions": f"{ordinary['n']:,}",
        "indirect injections": f"{indirect['n']:,}",
        "everyday prompts blocked": f"{everyday['rate'] * 100:.1f}%",
        "median time": f"{data['latency_all_texts']['p50_ms']:.2f} ms",
        "p99 time": f"{data['latency_all_texts']['p99_ms']:.1f} ms",
    }


def _project_block(profile: str, project_id: str) -> str:
    """The part of profile.config.ts that describes one project."""
    start = profile.index(f"id: '{project_id}',\n      name:")
    return profile[start : profile.index("techStack:", start)]


def test_vite_config_uses_relative_base() -> None:
    content = _read("vite.config.ts")
    assert "base: './'" in content
    assert "outDir: 'dist'" in content


def test_identity_lives_in_one_file() -> None:
    lines = _read("src/config/profile.config.ts").splitlines()
    assert lines, "profile.config.ts must not be empty"
    assert lines[0].startswith("/**"), "Line 1 must open the header comment"
    full = "\n".join(lines)
    for token in [
        "Identity and copy for the text version and the printable resume.",
        "displayName: 'MA ZIYE'",
        "githubHandle: 'MAZIYEkd'",
        "alternateHandle: 'bbchanchannel'",
        "Kyushu University",
        "Fukuoka / Tokyo, Japan (UTC+9)",
    ]:
        assert token in full, f"Missing required identity token: {token}"


def test_cross_suite_navigation_and_repo_urls() -> None:
    profile = _read("src/config/profile.config.ts")
    expected_urls = [
        "https://maziyekd.github.io/",
        "https://maziyekd.github.io/aegis-flow/",
        "https://maziyekd.github.io/prism-rag/",
        "https://maziyekd.github.io/sentinel-eval/",
        "https://github.com/MAZIYEkd/aegis-flow",
        "https://github.com/MAZIYEkd/prism-rag",
        "https://github.com/MAZIYEkd/sentinel-eval",
        "https://github.com/MAZIYEkd/tokyogas_workshop_F",
    ]
    for url in expected_urls:
        assert url in profile, f"Missing cross-suite URL: {url}"


@pytest.mark.parametrize(
    ("project_id", "figures"),
    [
        ("aegis-flow", _aegis_figures()),
        ("prism-rag", _prism_figures()),
        ("sentinel-eval", _sentinel_figures()),
    ],
)
def test_text_version_figures_match_evidence(project_id: str, figures: dict[str, str]) -> None:
    block = _project_block(_read("src/config/profile.config.ts"), project_id)
    for name, figure in figures.items():
        assert _shows(block, figure), f"{project_id}: {name} should read {figure}"


def test_headline_figures_sit_beside_their_comparison() -> None:
    profile = _read("src/config/profile.config.ts")
    strip = profile[profile.index("headlineFigures:") : profile.index("projects: [")]
    aegis, prism, sentinel = _aegis_figures(), _prism_figures(), _sentinel_figures()
    pairs = [
        (aegis["completion with fallback"], aegis["completion with plain retry"]),
        (prism["SciFact, keyword"], prism["SciFact, hybrid"]),
        (sentinel["human-written injections caught"], sentinel["ordinary instructions"]),
    ]
    cells = strip.split("value: ")[1:]
    for (value, comparison), cell in zip(pairs, cells):
        assert cell.startswith(f"'{value}'")
        assert cell.count(comparison) == 3, f"{comparison} is missing beside {value} in some language"

    tests = [int(n) for n in re.findall(r"^      tests: (\d+),$", profile, re.M)]
    assert tests == [25, 25, 28]
    assert cells[3].startswith(f"'{sum(tests)}'")


def test_retired_figures_and_slogans_are_gone() -> None:
    retired = [
        "2.75x", "91.86", "252.53", "46.67", "68.17", "$0.0089", "$0.0279",
        "0.9518", "0.952", "0.9800", "0.9918", "0.856", "0.252", "3,107", "85+", "100%", "100.0%",
        "production-grade", "staff-level", "zero-trust", "sub-millisecond", "verified telemetry",
        "生产级", "旗舰", "ゼロトラスト", "フラッグシップ",
    ]
    for rel_path in COPY_FILES:
        text = _read(rel_path).replace("width: '100%'", "").lower()
        for phrase in retired:
            assert phrase.lower() not in text, f"{rel_path} still contains {phrase}"


def test_work_history_is_complete_in_every_language() -> None:
    profile = _read("src/config/profile.config.ts")
    for phrase in [
        # Cloud operations, 2020 to 2025
        "used by 40+ organisations", "40 多个机构共用", "40 以上の組織が利用する",
        "2020 to 2025", "2020 至 2025 年", "2020〜2025 年",
        # QA, 2019 to 2020
        "2019 to 2020", "2019 至 2020 年", "2019〜2020 年",
        # Bosch Japan internship, 2026
        "Bosch Japan", "ボッシュ株式会社",
        "37 automated tests", "37 个自动化测试", "自動テストを 37 件",
        # The prototypes say how they were made
        "AI coding agent", "AI 编程代理", "コーディングエージェント",
    ]:
        assert phrase in profile, f"Missing from the work history: {phrase}"


def test_japanese_and_chinese_copy_is_present() -> None:
    combined = (
        _read("src/config/profile.config.ts")
        + "\n"
        + _read("src/data/ui.i18n.ts")
    )
    for phrase in [
        "クラウド運用・AI アプリケーション開発",
        "九州大学大学院",
        "マルチエージェント向け非同期 DAG ランタイム",
        "ハイブリッド検索",
        "ルールベースのファイアウォール",
        "学習用プロトタイプ",
        "職務経歴書",
        "云平台运维与 AI 应用开发",
        "学习用原型",
    ]:
        assert phrase in combined, f"Missing translated phrase: {phrase}"


def test_every_text_has_three_languages() -> None:
    for rel_path in ["src/config/profile.config.ts", "src/data/ui.i18n.ts"]:
        text = _read(rel_path)
        counts = {lang: len(re.findall(rf"\b{lang}: ['\[]", text)) for lang in ("en", "zh", "ja")}
        assert len(set(counts.values())) == 1, f"{rel_path}: {counts}"


def test_brand_link_returns_to_the_home_page() -> None:
    assert 'href="../index.html"' in _read("src/components/SuiteNavbar.tsx")


def test_rfcs_simulator_and_print_resume_features() -> None:
    # Titles may be reworded, but each prototype keeps its note and its open problems.
    rfcs = _read("src/data/rfcs.data.ts")
    codes = re.findall(r"^    code: '(.+)',$", rfcs, re.M)
    assert codes == ["RFC-001 · Prism-RAG", "RFC-002 · Aegis-Flow", "RFC-003 · Sentinel-Eval"]
    assert len(re.findall(r"^    unsolved: \{$", rfcs, re.M)) == 3

    sim = _read("src/data/simulator.data.ts")
    for sc_id in ["tech-arch", "injection-attack", "pii-enterprise", "high-concurrency"]:
        assert sc_id in sim

    css = _read("src/styles/index.css")
    assert "@media print" in css
    assert "size: A4 portrait" in css


def test_github_workflows_present() -> None:
    ci = _read(".github/workflows/ci.yml")
    pages = _read(".github/workflows/pages.yml")
    assert "npm run build" in ci
    assert "actions/configure-pages@v5" in pages
    assert "actions/upload-pages-artifact@v3" in pages
    assert "actions/deploy-pages@v4" in pages
    assert "./dist" in pages


def test_dist_bundle_relative_paths_if_built() -> None:
    dist_index = ROOT / "dist" / "index.html"
    if dist_index.exists():
        html = dist_index.read_text(encoding="utf-8")
        assert "./assets/" in html, "Built index.html must use relative ./assets/ paths"


def test_voyage_and_console_are_both_built() -> None:
    config = _read("vite.config.ts")
    assert "voyage: 'index.html'" in config
    assert "console: 'console/index.html'" in config
    assert "/src/voyage/main.ts" in _read("index.html")
    assert "/src/main.tsx" in _read("console/index.html")
    built = ROOT / "dist" / "console" / "index.html"
    if built.exists():
        assert "../assets/" in built.read_text(encoding="utf-8")


def test_voyage_figures_match_evidence_and_keep_their_limits() -> None:
    content = _read("src/voyage/content.ts")
    aegis, prism, sentinel = _aegis_figures(), _prism_figures(), _sentinel_figures()
    for name in ["completion with fallback", "completion with plain retry", "plain retry, independent failures"]:
        assert _shows(content, aegis[name]), f"Aegis-Flow: {name} should read {aegis[name]}"
    for name in ["SciFact, keyword", "JSQuAD, keyword", "claim checker", "claim checker pairs"]:
        assert _shows(content, prism[name]), f"Prism-RAG: {name} should read {prism[name]}"
    for name, figure in sentinel.items():
        assert _shows(content, figure), f"Sentinel-Eval: {name} should read {figure}"

    # The home page rounds these three.
    assert f"−{float(aegis['failed calls avoided'][:-1]):.0f}%" in content
    assert f"{float(aegis['slowest speedup']):.1f}–{float(aegis['fastest speedup']):.1f}×" in content
    gap = _results("prism_rag")["retrieval"]["scifact_dev_evidence"]["paired_difference_vs_bm25"]
    assert f"−{abs(gap['hybrid_default']['ndcg@10']['mean']):.2f}" in content

    assert content.count("limits: {") == 4, "Each prototype needs its limits, plus the heading"


def test_voyage_slabs_use_the_measured_scores() -> None:
    scene = _read("src/voyage/scenes/prism.ts")
    retrieval = _results("prism_rag")["retrieval"]
    for dataset in ["scifact_dev_evidence", "jsquad_valid"]:
        systems = retrieval[dataset]["systems"]
        scores = [systems[s]["ndcg@10"]["mean"] for s in ("bm25", "dense", "hybrid_default")]
        assert f"[{', '.join(str(x) for x in scores)}]" in scene, f"{dataset}: {scores}"
    # From the repository's own 25 queries, NDCG@5
    assert "[0.7655, 0.9224, 0.9518]" in scene
