"""
Automated integrity and regression tests for MAZIYEkd.github.io
(The Master Trilingual Design-Engineering Portfolio Hub).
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
        "M.S. Student @ Kyushu University",
        "Fukuoka / Tokyo, Japan (UTC+9)",
        "email: ''",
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
    ]
    for url in expected_urls:
        assert url in profile, f"Missing cross-suite URL: {url}"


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
        "512",
        "64",
    ]:
        assert token in mini_kv, f"Missing MiniKvWidget token: {token}"

    schematics = _read("src/components/ProjectVisuals.tsx")
    assert "id === 'kv-lab'" in schematics
    assert "id === 'trace-diff'" in schematics


def test_verified_benchmark_and_analytical_figures_embedded() -> None:
    combined = (
        _read("src/config/profile.config.ts")
        + "\n"
        + _read("src/data/architecture.data.ts")
        + "\n"
        + _read("src/data/rfcs.data.ts")
    )
    required_numbers = [
        "56.9×",
        "70,272",
        "160.0 KiB",
        "BigInt",
        "624.0ms",
        "212.0ms",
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
        assert metric in combined, f"Missing expected figure: {metric}"


def test_clean_honest_trilingual_copy_and_no_ai_buzzwords() -> None:
    combined = (
        _read("src/config/profile.config.ts")
        + "\n"
        + _read("src/data/ui.i18n.ts")
        + "\n"
        + _read("src/components/HeroSection.tsx")
    )
    for phrase in [
        "九州大学大学院",
        "職務経歴書",
        "主力ツール",
        "主打工具",
        "simulated faults",
        "offline RRF lab",
        "rule-based guard",
        "team sprint",
    ]:
        assert phrase in combined, f"Missing expected trilingual/honest phrase: {phrase}"

    for banned in ["staff-grade", "staff-level", "Staff Architecture", "enterprise-grade", "revolutionary", "production-hardened"]:
        assert banned.lower() not in combined.lower(), f"Found banned hype buzzword: {banned}"


def test_rfcs_simulator_and_print_resume_features() -> None:
    rfcs = _read("src/data/rfcs.data.ts")
    assert "RFC-001: Hybrid RRF k=60 vs Score Calibration Drift" in rfcs
    assert "RFC-002: 3-State Circuit Breaking in Async Agent DAGs" in rfcs
    assert "RFC-003: Sub-Millisecond Reversible PII Vaults & SSRF Tool Sandboxing" in rfcs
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
