"""
Automated integrity and regression tests for MAZIYEkd.github.io
(The Master Trilingual AI Systems & Full-Stack Engineering Portfolio Hub).
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def _read(rel_path: str) -> str:
    target = ROOT / rel_path
    assert target.exists(), f"Expected file missing: {rel_path}"
    return target.read_text(encoding="utf-8")


def test_vite_config_uses_relative_base() -> None:
    content = _read("vite.config.ts")
    assert "base: './'" in content
    assert "outDir: 'dist'" in content


def test_single_file_identity_switch_contract() -> None:
    lines = _read("src/config/profile.config.ts").splitlines()
    assert lines, "profile.config.ts must not be empty"
    assert lines[0].startswith("/**"), "Line 1 must open the 5-second identity switch header comment"
    full = "\n".join(lines)
    for token in [
        "5-SECOND SINGLE-FILE IDENTITY SWITCH",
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


def test_verified_benchmark_metrics_embedded() -> None:
    combined = (
        _read("src/config/profile.config.ts")
        + "\n"
        + _read("src/data/architecture.data.ts")
        + "\n"
        + _read("src/data/rfcs.data.ts")
    )
    required_numbers = [
        "2.75x",
        "91.86",
        "252.53",
        "100.0%",
        "46.67%",
        "-68.17%",
        "$0.0089",
        "$0.0279",
        "0.9518",
        "0.9800",
        "0.933",
        "0.375",
        "1.00",
        "0.9918",
        "0.856",
        "0.252",
        "3,107",
        "1,200",
    ]
    for metric in required_numbers:
        assert metric in combined, f"Missing verified suite benchmark figure: {metric}"


def test_idiomatic_trilingual_japanese_and_chinese_copy() -> None:
    combined = (
        _read("src/config/profile.config.ts")
        + "\n"
        + _read("src/data/ui.i18n.ts")
    )
    for phrase in [
        "AIシステム・LLMフルスタックエンジニア",
        "九州大学大学院",
        "マルチエージェントDAG",
        "ハイブリッド検索RAG",
        "ゼロトラストLLMガードレール",
        "職務経歴書",
        "AI 系统与大模型全栈工程师",
    ]:
        assert phrase in combined, f"Missing idiomatic trilingual phrase: {phrase}"


def test_rfcs_simulator_and_print_resume_features() -> None:
    rfcs = _read("src/data/rfcs.data.ts")
    assert "RFC-001: Hybrid RRF k=60 vs Score Calibration Drift" in rfcs
    assert "RFC-002: 3-State Circuit Breaking in Async Agent DAGs" in rfcs
    assert "RFC-003: Sub-Millisecond Reversible PII Vaults & SSRF Tool Sandboxing" in rfcs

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


def test_voyage_scores_match_and_keep_their_caveats() -> None:
    content = _read("src/voyage/content.ts")
    for figure in ["252.53", "91.86", "46.67%", "0.933", "0.375", "600 / 600", "0.86 ms"]:
        assert figure in content, f"Missing figure: {figure}"
    assert content.count("limits: {") == 4, "Each flagship needs its limits, plus the heading"
    assert "[0.7655, 0.9224, 0.9518]" in _read("src/voyage/scenes/prism.ts")
