"""
Checks for MAZIYEkd.github.io: links, languages, build paths, and that every
figure shown on the site matches evidence/<project>/results.json.
"""

import json
import re
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent

# Everything a visitor of the text version, or of the repository page, can read.
CONSOLE_FILES = sorted(
    str(path.relative_to(ROOT))
    for folder in ("src/config", "src/data", "src/components")
    for path in (ROOT / folder).glob("*.ts*")
) + ["src/App.tsx", "console/index.html"]
COPY_FILES = [*CONSOLE_FILES, "README.md"]

SERVICES = ["kumamoto-bus-ontime", "fukuoka-warning-guide"]
PROTOTYPES = ["aegis-flow", "prism-rag", "sentinel-eval"]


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


def _kv_figures() -> dict[str, str]:
    """KV cache per token from the published configurations, worked out here again."""
    # DeepSeek-V3: 61 layers, one 512 + 64 value latent per layer, 2 bytes per value in BF16.
    mla_values = (512 + 64) * 61
    # The comparison has 128 heads of 128 dimensions, with a key and a value each.
    full_values = 2 * 61 * 128 * 128
    # Llama 3.1 70B: 80 layers, 8 key/value heads of 128 dimensions, 1 byte per value in FP8.
    llama_bytes = 2 * 80 * 8 * 128
    return {
        "times smaller": f"{full_values / mla_values:.1f}",
        "DeepSeek-V3 bytes per token": f"{mla_values * 2:,}",
        "Llama 3.1 70B per token": f"{llama_bytes / 1024:.1f} KiB",
    }


def _bus_figures() -> dict[str, str]:
    data = _results("kumamoto_bus_ontime")
    again = data["recomputed"]
    # The copy states these as zero.
    assert data["negative_delays"] == again["different"] == again["not_found"] == 0
    return {
        "early departures shown as on time": f"{data['proven_early']} / {data['exactly_zero']}",
        "passings": f"{data['passings']:,}",
        "passings worked out again": f"{again['passings']:,}",
        "five or more minutes late": f"{data['share_late_5_min_pct']}%",
    }


def _warning_figures() -> dict[str, str]:
    data = _results("fukuoka_warning_guide")
    final, moments = data["final_state"], data["against_aggregates"]
    assert final["japan"] == final["japan_same"] and final["fukuoka"] == final["fukuoka_same"]
    assert moments["different_unexplained"] == 0
    survey = data["jma_survey"]
    assert round(100 * survey["trouble_explaining"] / survey["municipalities"]) == survey["pct"]
    return {
        "municipalities": f"{final['japan']:,}",
        "telegrams": f"{data['telegrams']:,}",
        "differences": str(moments["different"]),
        "comparisons": f"{moments['comparisons']:,}",
        "issue to feed": f"{data['issue_to_feed_s']['median']} s",
        "telegrams timed": str(data["issue_to_feed_s"]["n"]),
        "trouble explaining": f"{survey['pct']}%",
    }


def _project_block(project_id: str) -> str:
    """The part of profile.config.ts that describes one project."""
    profile = _read("src/config/profile.config.ts")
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
        "M.S. student at Kyushu University",
        "Fukuoka / Tokyo, Japan (UTC+9)",
        "email: 'ma.ziye.708@s.kyushu-u.ac.jp'",
    ]:
        assert token in full, f"Missing required identity token: {token}"


def test_cross_suite_navigation_and_all_six_urls() -> None:
    profile = _read("src/config/profile.config.ts")
    expected_urls = [
        "https://maziyekd.github.io/",
        "https://maziyekd.github.io/kv-lab/",
        "https://maziyekd.github.io/trace-diff/",
        "https://maziyekd.github.io/aegis-flow/",
        "https://maziyekd.github.io/prism-rag/",
        "https://maziyekd.github.io/sentinel-eval/",
        "https://github.com/MAZIYEkd/kv-lab",
        "https://github.com/MAZIYEkd/trace-diff",
        "https://github.com/MAZIYEkd/aegis-flow",
        "https://github.com/MAZIYEkd/prism-rag",
        "https://github.com/MAZIYEkd/sentinel-eval",
        "https://github.com/MAZIYEkd/tokyogas_workshop_F",
        *(f"https://github.com/MAZIYEkd/{name}" for name in SERVICES),
    ]
    for url in expected_urls:
        assert url in profile, f"Missing cross-suite URL: {url}"


def test_every_project_links_to_its_evidence_folder() -> None:
    profile = _read("src/config/profile.config.ts")
    assert ".github.io/tree/main/evidence`" in profile
    for project_id in [*SERVICES, "kv-lab", "trace-diff", *PROTOTYPES]:
        folder = project_id.replace("-", "_")
        assert f"evidenceUrl: `${{EVIDENCE_URL}}/{folder}`" in _project_block(project_id)
        assert (ROOT / "evidence" / folder).is_dir(), f"evidence/{folder} is missing"


def test_featured_tools_and_mini_kv_widget_present() -> None:
    app = _read("src/App.tsx")
    assert "MiniKvWidget" in app
    assert "maziye_theme_v3" in app

    mini_kv = _read("src/components/MiniKvWidget.tsx")
    for token in [
        "llama-3.1-8b",
        "llama-3.1-70b",
        "qwen-2.5-72b",
        "deepseek-v3-mla",
        "https://maziyekd.github.io/kv-lab/",
        "kvLoraRank: 512",
        "qkRopeHeadDim: 64",
    ]:
        assert token in mini_kv, f"Missing MiniKvWidget token: {token}"

    schematics = _read("src/components/ProjectVisuals.tsx")
    assert "id === 'kv-lab'" in schematics
    assert "id === 'trace-diff'" in schematics


@pytest.mark.parametrize(
    ("project_id", "figures"),
    [
        ("kumamoto-bus-ontime", _bus_figures()),
        ("fukuoka-warning-guide", _warning_figures()),
        ("kv-lab", _kv_figures()),
        ("aegis-flow", _aegis_figures()),
        ("prism-rag", _prism_figures()),
        ("sentinel-eval", _sentinel_figures()),
    ],
)
def test_text_version_figures_match_evidence(project_id: str, figures: dict[str, str]) -> None:
    block = _project_block(project_id)
    for name, figure in figures.items():
        assert _shows(block, figure), f"{project_id}: {name} should read {figure}"


def test_headline_figures_sit_beside_their_comparison() -> None:
    profile = _read("src/config/profile.config.ts")
    strip = profile[profile.index("headlineFigures: [") : profile.index("] as HeadlineFigure[]")]
    kv, aegis, prism, sentinel = _kv_figures(), _aegis_figures(), _prism_figures(), _sentinel_figures()
    cells = strip.split("value: ")[1:]
    assert len(cells) == 6

    assert cells[0].startswith(f"'{_bus_figures()['early departures shown as on time']}'")
    # The number of municipalities that agree never stands without the number that was compared.
    everywhere = _warning_figures()["municipalities"]
    assert cells[1].startswith(f"'{everywhere}'") and cells[1].count(everywhere) == 4
    # A made-up comparison is called one, in every language.
    assert cells[2].startswith(f"'{kv['times smaller']}×'")
    for phrase in ["hypothetical", "假想", "仮想"]:
        assert phrase in cells[2]

    pairs = [
        (aegis["completion with fallback"], aegis["completion with plain retry"]),
        (prism["SciFact, keyword"], prism["SciFact, hybrid"]),
        (sentinel["human-written injections caught"], sentinel["ordinary instructions"]),
    ]
    for (value, comparison), cell in zip(pairs, cells[3:]):
        assert cell.startswith(f"'{value}'")
        assert cell.count(comparison) == 3, f"{comparison} is missing beside {value} in some language"


def test_the_two_tools_state_their_limits() -> None:
    kv = _project_block("kv-lab")
    for phrase in [
        "hypothetical full multi-head cache of 128 heads × 128 dimensions", "假想的完整多头缓存（128 头 × 128 维）",
        "128 ヘッド × 128 次元と仮定した", "Neither value was measured", "没有实测过", "実測していません",
    ]:
        assert phrase in kv, f"kv-lab no longer says: {phrase}"
    trace = _project_block("trace-diff")
    for phrase in ["made-up examples", "不是真实系统的记录", "実際のシステムの記録ではありません"]:
        assert phrase in trace, f"trace-diff no longer says: {phrase}"


def test_the_two_services_state_their_limits_and_sources() -> None:
    texts = {
        "kumamoto-bus-ontime": [
            "say nothing about a normal weekday", "不能代表平日", "平日の状況は分かりません",
            "lower bound", "下限", "Eugene Bus Watch (MIT)", "九州産交バス", "熊本都市バス", "熊本電鉄バス", "熊本バス", "CC BY 4.0",
        ],
        "fukuoka-warning-guide": [
            "does not replace the alerts on your phone", "不能代替手机上的紧急警报", "緊急速報の代わりにはなりません",
            "Source: Japan Meteorological Agency, processed", "来源：日本气象厅，经加工", "出典：気象庁（加工して作成）",
        ],
    }
    for project_id, phrases in texts.items():
        for phrase in phrases:
            assert phrase in _project_block(project_id), f"{project_id} no longer says: {phrase}"


def test_retired_figures_and_slogans_are_gone() -> None:
    # The hand-made test set scored 0.952 / 0.980. Only the note that explains it may show them.
    self_made = ["0.952", "0.980"]
    retired = [
        "2.75x", "91.86", "252.53", "46.67", "68.17", "$0.0089", "$0.0279",
        "0.9518", "0.9800", "0.9918", "0.856", "0.252", "3,107", "100%", "100.0%",
        "production-grade", "production-hardened", "enterprise-grade", "staff-grade", "staff-level",
        "zero-trust", "revolutionary", "sub-millisecond", "verified telemetry", "sota", "deep dive",
        "zero fake", "生产级", "旗舰", "零假数据", "ゼロトラスト", "フラッグシップ", "擬似ベンチマーク",
        "—",
    ]
    for rel_path in COPY_FILES:
        text = _read(rel_path)
        # CSS widths are not claims.
        text = re.sub(r"(width|height|maxWidth|maxHeight|flex): '[^']*100%'", "", text).lower()
        banned = retired if rel_path == "src/data/rfcs.data.ts" else retired + self_made
        for phrase in banned:
            assert phrase.lower() not in text, f"{rel_path} still contains {phrase}"


def test_private_details_stay_out() -> None:
    """The owner took the work history off this page. Keep it out, and show only the address they chose."""
    public = re.search(r"email: '([^']*)'", _read("src/config/profile.config.ts")).group(1)
    assert f"const MAIL = '{public}';" in _read("src/voyage/content.ts")
    for rel_path in COPY_FILES:
        text = _read(rel_path)
        for phrase in [
            "Bosch", "ボッシュ", "博世", "40+", "40 多个", "40 以上", "March 2028", "2028 年", "Antigravity",
        ]:
            assert phrase not in text, f"{rel_path} mentions {phrase}"
        # example.com is reserved for samples; the pipeline simulation uses it.
        addresses = set(re.findall(r"[\w.+-]+@(?:[\w-]+\.)+[a-zA-Z]{2,}", text))
        assert all(a == public or a.endswith("@example.com") for a in addresses), f"{rel_path} shows another e-mail address"


def test_japanese_and_chinese_copy_is_present() -> None:
    combined = "\n".join(_read(path) for path in CONSOLE_FILES)
    for phrase in [
        "九州大学大学院",
        "職務経歴書",
        "主力ツール",
        "主打工具",
        "マルチエージェント向け非同期 DAG ランタイム",
        "ルールベースのファイアウォール",
        "多智能体异步 DAG 运行时",
        "LLM 应用的规则防火墙",
    ]:
        assert phrase in combined, f"Missing translated phrase: {phrase}"


def test_every_text_has_three_languages() -> None:
    for rel_path in CONSOLE_FILES:
        if not rel_path.startswith(("src/config", "src/data")):
            continue
        text = _read(rel_path)
        counts = {lang: len(re.findall(rf"\b{lang}: *\n? *['\"`\[]", text)) for lang in ("en", "zh", "ja")}
        assert len(set(counts.values())) == 1, f"{rel_path}: {counts}"


def test_text_version_links_home_and_shares_the_language() -> None:
    assert "homeUrl: '../'" in _read("src/config/profile.config.ts")
    assert "href={PROFILE_CONFIG.homeUrl}" in _read("src/components/SuiteNavbar.tsx")
    app = _read("src/App.tsx")
    assert "from './voyage/language'" in app
    assert "maziye_locale" in app
    assert "maziye_locale" in _read("src/voyage/language.ts")


def test_architecture_names_files_that_exist() -> None:
    """Module paths checked against the three repositories on 2026-12-31."""
    known = {
        "aegis_flow": {"server", "engine", "circuit_breaker", "router"},
        "prism_rag": {"server", "fusion", "bm25", "tokenizer", "vector", "grounding"},
        "sentinel_eval": {"server", "injection", "pii_vault", "tool_policy"},
    }
    paths = set(re.findall(r"\b(aegis_flow|prism_rag|sentinel_eval)/(\w+)\.py", _read("src/data/architecture.data.ts")))
    assert {package for package, _ in paths} == set(known)
    for package, module in paths:
        assert module in known[package], f"{package}/{module}.py is not in the repository"


def test_rfcs_simulator_and_print_resume_features() -> None:
    # Titles may be reworded, but each prototype keeps its note and its open problems.
    rfcs = _read("src/data/rfcs.data.ts")
    codes = re.findall(r"^    code: '(.+)',$", rfcs, re.M)
    assert codes == ["RFC-001 · Prism-RAG", "RFC-002 · Aegis-Flow", "RFC-003 · Sentinel-Eval"]
    assert len(re.findall(r"^    unsolved: \{$", rfcs, re.M)) == 3
    assert "`****`" not in rfcs

    sim = _read("src/data/simulator.data.ts")
    for sc_id in ["tech-arch", "injection-attack", "pii-enterprise", "high-concurrency"]:
        assert sc_id in sim

    css = _read("src/styles/index.css")
    assert "@media print" in css
    assert "size: A4 portrait" in css
    assert "--bg: #ffffff" in css

    resume = _read("src/components/ResumeModal.tsx")
    assert "featuredTools" in resume
    assert "flagshipProjects" in resume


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

    kv = _results("kv_lab")
    checked, different = kv["headline"]["fields_checked"], kv["headline"]["fields_different"]
    assert f"'{checked - different} / {checked}'" in content
    light = kv["latency_against_nvidia"]["tpot_at_2_requests_per_s"]
    assert f"−{abs(light['median_error_pct'])}%" in content
    ratios = kv["deepseek_v3_ratio"]["ratio_by_baseline"]
    for baseline in ["128 KV heads x 128 dims (kv-lab, hypothetical model)", "GQA, 8 KV heads x 128 dims (as Llama 3.1)"]:
        assert _shows(content, f"{ratios[baseline]:.1f}"), f"kv-lab: {baseline}"

    trace = _results("trace_diff")
    trees = [trace["random_trees_nested"], trace["random_trees_overhanging_children"]]
    assert sum(t["self_time_mismatches"] for t in trees) == 0
    assert f"{sum(t['self_time_checks'] for t in trees):,}" in content
    status = trace["public_traces"]["by_status"]
    assert f"'{status['parsed']} / {status['parsed'] + status['failed']}'" in content
    assert f"{trace['public_traces']['largest_parsed']['spans']:,}" in content

    for name, figure in {**_bus_figures(), **_warning_figures()}.items():
        assert _shows(content, figure), f"{name} should read {figure}"
    for source in ["九州産交バス, 熊本都市バス, 熊本電鉄バス, 熊本バス, CC BY 4.0", "Japan Meteorological Agency, processed", "Eugene Bus Watch (MIT)"]:
        assert source in content, f"Missing credit: {source}"

    assert content.count("limits: {") == 8, "Each of the seven projects needs its limits, plus the heading"


def test_voyage_recap_repeats_the_measured_figures() -> None:
    """The last screen sums up each project in one line, in three languages."""
    content = _read("src/voyage/content.ts")
    recap = content[content.index("recap: [\n") :]
    recap = recap[: recap.index("\n    ],")]
    lines = {row.split("'")[1]: row for row in recap.splitlines() if "to: '" in row}
    aegis, prism, sentinel = _aegis_figures(), _prism_figures(), _sentinel_figures()
    kv = _results("kv_lab")["headline"]
    trace = _results("trace_diff")
    checks = sum(trace[t]["self_time_checks"] for t in ["random_trees_nested", "random_trees_overhanging_children"])
    alpaca = _results("sentinel_eval")["datasets"]["alpaca_instructions"]
    attacks = _results("sentinel_eval")["headline"]["tensor_trust_recall"]
    assert kv["fields_different"] == 0 and alpaca["flagged"] == 0
    expected = {
        "kumamoto-bus-ontime": [_bus_figures()["early departures shown as on time"].split(" / ")[0]],
        "fukuoka-warning-guide": [_warning_figures()["municipalities"]],
        "kv-lab": [str(kv["fields_checked"])],
        "trace-diff": [f"{checks:,}"],
        "aegis-flow": [aegis["completion with fallback"], aegis["completion with plain retry"]],
        "prism-rag": [prism["SciFact, keyword"]],
        "sentinel-eval": [f"{alpaca['n']:,}", f"{attacks['rate'] * 100:.1f}%"],
    }
    assert set(lines) == set(expected)
    for project, figures in expected.items():
        for figure in figures:
            assert lines[project].count(figure) >= 3, f"{project}: {figure} should appear in all three languages"


def test_voyage_cache_block_is_to_scale() -> None:
    """One cube stands for the same number of bytes in every state of the kv-lab scene."""
    content = _read("src/voyage/content.ts")
    mla = _results("kv_lab")["deepseek_v3_ratio"]["whole_model_bf16_bytes_per_token"]["deepseek-v3"]
    assert mla == (512 + 64) * 61 * 2
    cube = mla / 30
    full, shared = 2 * 61 * 128 * 128 * 2, 2 * 61 * 8 * 128 * 2
    assert f"{full / 2**20:.2f} MiB" in content and f"{round(full / cube):,}" in content
    assert f"{shared / 1024:.0f} KiB" in content and str(round(shared / cube)) in content
    assert f"{mla / 1024:.1f} KiB" in content


def test_voyage_shows_recorded_buses_and_warnings() -> None:
    """Both new scenes play back recorded public data, and their captions say the same as the data."""
    content = _read("src/voyage/content.ts")
    buses = json.loads(_read("src/voyage/data/buses.json"))
    assert buses["day"] == "2027-01-01" and len(buses["trips"]) > 200
    stops = len(buses["stops"]) // 2
    for run in buses["trips"]:
        assert len(run) % 3 == 0 and all(0 <= s < stops for s in run[0::3])

    week = json.loads(_read("src/voyage/data/warnings.json"))
    peak = max(week["steps"], key=lambda step: step[1].count("2"))
    assert peak[0] == "2026-12-31T21:16"
    warned = peak[1].count("2")
    assert f"福冈市等 {warned} 个市町" in content and f"福岡市など {warned} 市町" in content
    assert f"Fukuoka City and {warned - 1} other municipalities" in content


def test_voyage_slabs_use_the_measured_scores() -> None:
    scene = _read("src/voyage/scenes/prism.ts")
    retrieval = _results("prism_rag")["retrieval"]
    for dataset in ["scifact_dev_evidence", "jsquad_valid"]:
        systems = retrieval[dataset]["systems"]
        scores = [systems[s]["ndcg@10"]["mean"] for s in ("bm25", "dense", "hybrid_default")]
        assert f"[{', '.join(str(x) for x in scores)}]" in scene, f"{dataset}: {scores}"
    # From the repository's own 25 queries, NDCG@5
    assert "[0.7655, 0.9224, 0.9518]" in scene
