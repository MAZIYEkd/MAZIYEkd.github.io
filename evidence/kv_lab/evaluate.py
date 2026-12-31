#!/usr/bin/env python3
"""Check kv-lab's model table, cache sizes and latency model against published sources.

Usage (standard library only, Python >= 3.10, a few seconds):

    git clone https://github.com/MAZIYEkd/kv-lab /tmp/kv-lab
    python3 -I evaluate.py --repo /tmp/kv-lab --data /tmp/kv_lab_data --out results.json

Missing source files are downloaded into --data from commit-pinned URLs and checked against a SHA-256.
Python sources are read with ast and never imported or executed. Only numbers are taken from them.
Licences: gemma_pytorch and LitGPT Apache-2.0, DeepSeek-V3 code MIT, llama-models Llama licences,
TensorRT-LLM and Megatron-LM as stated in their LICENSE files.

Protocol, fixed before the first run:
  1. Model dimensions. Every field of kv_lab/specs.py that the source states (or fixes by its own
     formula) must be equal. Sources: Meta's llama-models, Google's gemma_pytorch and DeepSeek's own
     config for their models. Alibaba's config.json files were not reachable from the test machine, so
     Qwen 2.5 is checked against LitGPT's table (third party, cites the Hugging Face config it copies).
     The 7B and 32B rows are checked again against NVIDIA's Megatron-LM launch scripts.
  2. KV bytes per token, recomputed here from the published dimensions, BF16 and FP8, all models. Must be equal.
     Parameter counts are recomputed from the same dimensions; the relative difference is reported.
  3. The DeepSeek-V3 ratio, against several baselines.
  4. Decode latency. NVIDIA's TensorRT-LLM v0.17.0 page lists mean inter-token latency for Llama 3.1 8B
     (1 GPU) and 70B (4 GPUs) on H100 80GB HBM3 in BF16. All 36 H100 rows are used. kv-lab runs with its
     default MFU 0.55 and bandwidth use 0.70; batch = output tokens/s x inter-token latency (sequences
     decoding at once), context = input + half the output. Error = predicted / published - 1. The
     lightest load (2 requests/s) is the main figure, because kv-lab describes a decode step without
     prefill in between. Time to first token at 2 requests/s is compared the same way with batch 1.
     No published figure was found for the other models or GPUs with batch or load stated, so none is used.
  5. GPU table, against the hardware table NVIDIA ships in TensorRT-LLM v0.17.0. Prices, power and GPUs
     without a source are listed as unchecked.

Added after the first look at kv_lab/physics.py: the expected share of DeepSeek-V3 weights read per
decode step, recomputed from the published expert sizes.
"""
from __future__ import annotations

import argparse
import ast
import datetime
import hashlib
import json
import os
import platform
import re
import statistics
import subprocess
import sys
import urllib.request
from pathlib import Path

RAW = "https://raw.githubusercontent.com/"
TRT = "NVIDIA/TensorRT-LLM/258c7540c03517def55d9a5aadfa9288af474e1b/"  # tag v0.17.0
MEGATRON = "NVIDIA/Megatron-LM/9df4f8dbdc6969e5b3c007b6a64aa7a1a529cc1f/"
SOURCES = {
    "llama": ("meta-llama/llama-models/a059b09c423d05633c039e1874581da5f855b044/models/sku_list.py",
              "a71a8ca23c8daf3d1daec02c13e9916c36e315c5056b56ed20b18df98d10c486"),
    "gemma": ("google/gemma_pytorch/014acb7ac4563a5f77c76d7ff98f31b568c16508/gemma/config.py",
              "43bcc8e024815e18e41045fd168509669ffc2af506061fa598db795e021dafd1"),
    "deepseek": ("deepseek-ai/DeepSeek-V3/9b4e9788e4a3a731f7567338ed15d3ec549ce03b/inference/configs/config_671B.json",
                 "d21d797509598ffaa7c22686abdf3a94e38f31a6193dc158fffe0a6fb6ef5010"),
    "litgpt": ("Lightning-AI/litgpt/5eb8e7c8be7a6c9421f6443c6a2494253ccca26d/litgpt/config.py",
               "023bcab05da2e7cee6229833493692666191f309224e7b531584bdbf0431031b"),
    "megatron_7b": (MEGATRON + "examples/post_training/modelopt/conf/Qwen/Qwen2.5-7B-Instruct.sh",
                    "ed12932c72efeca7ca5731d92bce4afbd9472f857c77fe7d4e7a608122d8426c"),
    "megatron_32b": (MEGATRON + "examples/rl/model_configs/qwen_2p5_32b.sh",
                     "d653376ac0a9d511df84ccfeaf635aa60f83c79686cbc7376c08d0e833ef5101"),
    "trt_perf": (TRT + "docs/source/performance/perf-overview.md",
                 "ad7de76072505c06b2fa647dfa1d1abce34e4d68cc7197934248c970653f3f45"),
    "trt_gpus": (TRT + "tensorrt_llm/auto_parallel/cluster_info.py",
                 "79cbc7b62599410e8f2e2611d1b0326e7e84b66153bb6b1901d844d6e18d305a"),
}


def fetch(name: str, data: Path) -> str:
    rel, want = SOURCES[name]
    path = data / rel.replace("/", "__")
    if not path.exists():
        with urllib.request.urlopen(RAW + rel, timeout=60) as resp:
            path.write_bytes(resp.read())
    blob = path.read_bytes()
    if hashlib.sha256(blob).hexdigest() != want:
        sys.exit(f"SHA-256 mismatch for {path}")
    return blob.decode("utf-8")


# ---------------------------------------------------------------- published model dimensions

def value(node, names):
    """The value of a literal, a known constant or an attribute name; anything else is None."""
    if isinstance(node, ast.Constant):
        return node.value
    if isinstance(node, ast.Name):
        return names.get(node.id)
    if isinstance(node, ast.Dict):
        return {value(k, names): value(v, names) for k, v in zip(node.keys, node.values)}
    return node.attr if isinstance(node, ast.Attribute) else None


def keywords(call: ast.Call, names) -> dict:
    return {k.arg: value(k.value, names) for k in call.keywords if k.arg}


def constants(tree) -> dict:
    return {n.targets[0].id: n.value.value for n in tree.body
            if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name) and isinstance(n.value, ast.Constant)}


def llama_dims(text: str, sku: str) -> dict:
    tree = ast.parse(text)
    names = constants(tree)
    found = [kw["arch_args"] for n in ast.walk(tree) if isinstance(n, ast.Call)
             for kw in [keywords(n, names)] if kw.get("core_model_id") == sku and kw.get("arch_args")]
    a = found[0]
    # FFN width as computed in llama-models/models/llama3/model.py (FeedForward and its caller)
    hidden = int(a["ffn_dim_multiplier"] * int(2 * (4 * a["dim"]) / 3))
    hidden = a["multiple_of"] * ((hidden + a["multiple_of"] - 1) // a["multiple_of"])
    return {"n_layers": a["n_layers"], "d_model": a["dim"], "n_q_heads": a["n_heads"], "n_kv_heads": a["n_kv_heads"],
            "head_dim": a["dim"] // a["n_heads"], "d_ff": hidden, "vocab_size": a["vocab_size"]}


def gemma_dims(text: str, func: str) -> dict:
    tree = ast.parse(text)
    cls = next(n for n in tree.body if isinstance(n, ast.ClassDef) and n.name == "GemmaConfig")
    cfg = {n.target.id: value(n.value, {}) for n in cls.body if isinstance(n, ast.AnnAssign) and n.value is not None}
    fn = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == func)
    cfg.update(keywords(next(n for n in ast.walk(fn) if isinstance(n, ast.Return)).value, {}))
    return {"n_layers": cfg["num_hidden_layers"], "d_model": cfg["hidden_size"], "n_q_heads": cfg["num_attention_heads"],
            "n_kv_heads": cfg["num_key_value_heads"], "head_dim": cfg["head_dim"], "d_ff": cfg["intermediate_size"],
            "vocab_size": cfg["vocab_size"], "max_context": cfg["max_position_embeddings"]}


def litgpt_dims(text: str, name: str) -> dict:
    c = next(kw for n in ast.walk(ast.parse(text)) if isinstance(n, ast.Call)
             for kw in [keywords(n, {})] if kw.get("name") == name and "n_layer" in kw)
    return {"n_layers": c["n_layer"], "d_model": c["n_embd"], "n_q_heads": c["n_head"], "n_kv_heads": c["n_query_groups"],
            "head_dim": c["n_embd"] // c["n_head"], "d_ff": c["intermediate_size"], "vocab_size": c["padded_vocab_size"],
            "max_context": c["block_size"]}


def megatron_dims(text: str) -> dict:
    flags = {"n_layers": "num-layers", "d_model": "hidden-size", "d_ff": "ffn-hidden-size",
             "n_q_heads": "num-attention-heads", "n_kv_heads": "num-query-groups"}
    return {f: int(re.search(rf"--{flag}\s+(\d+)", text)[1]) for f, flag in flags.items()}


def deepseek_dims(text: str) -> tuple[dict, dict]:
    c = json.loads(text)
    return {"n_layers": c["n_layers"], "d_model": c["dim"], "n_q_heads": c["n_heads"], "head_dim": c["v_head_dim"],
            "d_ff": c["inter_dim"], "vocab_size": c["vocab_size"], "n_routed_experts": c["n_routed_experts"],
            "n_active_experts": c["n_activated_experts"], "kv_lora_rank": c["kv_lora_rank"],
            "qk_rope_head_dim": c["qk_rope_head_dim"]}, c


def dense_params(family: str, d: dict) -> int:
    dim, q, kv = d["d_model"], d["n_q_heads"] * d["head_dim"], d["n_kv_heads"] * d["head_dim"]
    layer = 2 * dim * q + 2 * dim * kv + 3 * dim * d["d_ff"]
    norms, embeddings = 2, 2
    if family == "qwen":
        layer += q + 2 * kv  # bias on query, key and value
    if family == "gemma":
        norms, embeddings = 4, 1  # extra post-norms, tied embedding
    return d["n_layers"] * (layer + norms * dim) + embeddings * d["vocab_size"] * dim + dim


def deepseek_params(c: dict) -> tuple[int, int]:
    """(all parameters, routed-expert parameters) of DeepSeek-V3 without the multi-token-prediction layer."""
    d, h = c["dim"], c["n_heads"]
    qk = c["qk_nope_head_dim"] + c["qk_rope_head_dim"]
    attn = (d * c["q_lora_rank"] + c["q_lora_rank"] + c["q_lora_rank"] * h * qk
            + d * (c["kv_lora_rank"] + c["qk_rope_head_dim"]) + c["kv_lora_rank"]
            + c["kv_lora_rank"] * h * (c["qk_nope_head_dim"] + c["v_head_dim"]) + h * c["v_head_dim"] * d)
    expert = 3 * d * c["moe_inter_dim"]
    sparse = c["n_layers"] - c["n_dense_layers"]
    routed = sparse * c["n_routed_experts"] * expert
    total = (c["n_layers"] * (attn + 2 * d) + c["n_dense_layers"] * 3 * d * c["inter_dim"] + routed
             + sparse * (c["n_shared_experts"] * expert + c["n_routed_experts"] * (d + 1)) + 2 * c["vocab_size"] * d + d)
    return total, routed


# ---------------------------------------------------------------- published latency and GPUs

def latency_rows(text: str) -> list[dict]:
    """The 'Online Serving Measurements' table; empty cells repeat the value above."""
    rows, last = [], [""] * 6
    for line in text.split("## Online Serving Measurements")[1].split("*TP stands for")[0].splitlines():
        cells = [c.strip() for c in line.split("|")[1:12]]
        if len(cells) < 11 or not cells[10].isdigit():
            continue
        last = [c or prev for c, prev in zip(cells[:6], last)]
        rows.append(dict(zip(("model", "gpu", "tp", "isl", "osl", "qps"), last)) |
                    {"ttft_ms": float(cells[7]), "itl_ms": float(cells[8]), "out_tok_s": float(cells[10])})
    return rows


def gpu_table(text: str) -> dict:
    tree, out = ast.parse(text), {}
    shared = {}
    for node in ast.walk(tree):
        if not isinstance(node, ast.Dict):
            continue
        for k, v in zip(node.keys, node.values):
            if isinstance(k, ast.Constant) and isinstance(v, ast.Call) and getattr(v.func, "id", "") == "MathThroughput":
                shared[k.value] = keywords(v, {})
    for node in ast.walk(tree):
        if not isinstance(node, ast.Dict):
            continue
        for k, v in zip(node.keys, node.values):
            if not (isinstance(k, ast.Constant) and isinstance(v, ast.Call) and getattr(v.func, "id", "") == "ClusterInfo"):
                continue
            row = keywords(v, {})
            math = next((kw.value for kw in v.keywords if kw.arg == "math_throughput"), None)
            flops = keywords(math, {}) if isinstance(math, ast.Call) else shared.get(math.slice.value, {}) if isinstance(math, ast.Subscript) else {}
            out[k.value] = {"vram_gib": row.get("memory_budget_per_device"), "mem_bandwidth_gbps": row.get("memory_bw"),
                            "peak_bf16_tflops": flops.get("bfloat16"), "peak_fp8_tflops": flops.get("fp8"),
                            "peak_int8_tops": flops.get("int8")}
    return out


def summary(errors: list[float]) -> dict:
    return {"n": len(errors), "median_error_pct": round(statistics.median(errors) * 100, 1),
            "min_error_pct": round(min(errors) * 100, 1), "max_error_pct": round(max(errors) * 100, 1),
            "median_absolute_error_pct": round(statistics.median(map(abs, errors)) * 100, 1)}


def git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True, check=True).stdout.strip()


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--repo", type=Path, required=True, help="checkout of kv-lab")
    ap.add_argument("--data", type=Path, required=True, help="download cache, outside any repository")
    ap.add_argument("--out", type=Path, required=True, help="results JSON to write")
    args = ap.parse_args()
    args.data.mkdir(parents=True, exist_ok=True)
    repo = args.repo.resolve()

    sys.dont_write_bytecode = True  # leave the checkout untouched
    sys.path.insert(0, str(repo))
    from kv_lab.physics import CalculationConfig, active_expert_fraction, calculate, kv_bytes_per_token
    from kv_lab.specs import GPU_SPECS, MODEL_SPECS

    text = {name: fetch(name, args.data) for name in SOURCES}
    v3_dims, v3 = deepseek_dims(text["deepseek"])
    published = {
        "llama-3.1-8b": ("llama", "publisher", llama_dims(text["llama"], "llama3_1_8b")),
        "llama-3.1-70b": ("llama", "publisher", llama_dims(text["llama"], "llama3_1_70b")),
        "llama-3.3-70b": ("llama", "publisher", llama_dims(text["llama"], "llama3_3_70b_instruct")),
        "gemma-2-9b": ("gemma", "publisher", gemma_dims(text["gemma"], "get_config_for_9b")),
        "gemma-2-27b": ("gemma", "publisher", gemma_dims(text["gemma"], "get_config_for_27b")),
        "deepseek-v3-mla": ("deepseek", "publisher", v3_dims),
        "qwen-2.5-7b": ("litgpt", "third party", litgpt_dims(text["litgpt"], "Qwen2.5-7B{}")),
        "qwen-2.5-32b": ("litgpt", "third party", litgpt_dims(text["litgpt"], "Qwen2.5-32B{}")),
        "qwen-2.5-72b": ("litgpt", "third party", litgpt_dims(text["litgpt"], "Qwen2.5-72B{}")),
    }

    # 1 and 2: dimensions, KV bytes per token, parameter counts
    models = {}
    for mid, spec in MODEL_SPECS.items():
        if mid not in published:
            models[mid] = {"source": None}
            continue
        src, kind, dims = published[mid]
        elements = (dims["n_layers"] * (dims["kv_lora_rank"] + dims["qk_rope_head_dim"]) if src == "deepseek"
                    else 2 * dims["n_layers"] * dims["n_kv_heads"] * dims["head_dim"])
        params = deepseek_params(v3)[0] if src == "deepseek" else dense_params("qwen" if src == "litgpt" else src, dims)
        models[mid] = {
            "source": RAW + SOURCES[src][0], "source_kind": kind,
            "fields_checked": len(dims), "different": {f: {"published": v, "kv_lab": getattr(spec, f)} for f, v in dims.items() if getattr(spec, f) != v},
            "kv_bytes_per_token_bf16": 2 * elements,
            "kv_bytes_equal": kv_bytes_per_token(spec, "bf16") == 2 * elements and kv_bytes_per_token(spec, "fp8") == elements,
            "params_from_dimensions_b": round(params / 1e9, 3), "params_kv_lab_b": spec.params_b,
            "params_difference_pct": round((spec.params_b * 1e9 / params - 1) * 100, 2),
        }

    for mid, src in (("qwen-2.5-7b", "megatron_7b"), ("qwen-2.5-32b", "megatron_32b")):
        dims = megatron_dims(text[src])
        models[mid]["second_source"] = {"url": RAW + SOURCES[src][0], "fields_checked": len(dims),
                                        "different": [f for f, v in dims.items() if getattr(MODEL_SPECS[mid], f) != v]}

    # 3: the DeepSeek-V3 ratio
    latent = v3["kv_lora_rank"] + v3["qk_rope_head_dim"]
    heads, hd, plain = v3["n_heads"], v3["v_head_dim"], v3["dim"] // v3["n_heads"]
    baselines = {
        "128 KV heads x 128 dims (kv-lab, hypothetical model)": 2 * heads * hd,
        "V3's own keys and values stored uncompressed (128 heads x 128 dims, plus the shared 64-dim rotary key)": 2 * heads * hd + v3["qk_rope_head_dim"],
        "128 KV heads x 56 dims (head_dim = d_model / heads)": 2 * heads * plain,
        "GQA, 16 KV heads x 128 dims (8 queries per KV head)": 2 * 16 * hd,
        "GQA, 8 KV heads x 128 dims (as Llama 3.1)": 2 * 8 * hd,
        "GQA, 8 KV heads x 56 dims": 2 * 8 * plain,
    }
    v3_bytes = models["deepseek-v3-mla"]["kv_bytes_per_token_bf16"]
    mla = {"cached_elements_per_layer": latent, "ratio_by_baseline": {k: round(v / latent, 2) for k, v in baselines.items()},
           "whole_model_bf16_bytes_per_token": {"deepseek-v3": v3_bytes, "llama-3.1-70b": models["llama-3.1-70b"]["kv_bytes_per_token_bf16"]},
           "llama_3_1_70b_over_deepseek_v3": round(models["llama-3.1-70b"]["kv_bytes_per_token_bf16"] / v3_bytes, 2)}

    # 4: published latency
    rows = []
    for r in latency_rows(text["trt_perf"]):
        mid = {"LLaMA 3.1 70B": "llama-3.1-70b", "LLaMA 3.1 8B": "llama-3.1-8b"}[r["model"]]
        if not r["gpu"].startswith("H100"):
            continue
        isl, osl, tp = int(r["isl"]), int(r["osl"]), int(r["tp"])
        batch = max(1, round(r["out_tok_s"] * r["itl_ms"] / 1000))
        base = dict(model_id=mid, gpu_id="h100-sxm-80gb", tp=tp, weight_precision="bf16", kv_precision="bf16")
        tpot = calculate(CalculationConfig(**base, context_length=isl + osl // 2, batch_size=batch)).tpot_ms
        ttft = calculate(CalculationConfig(**base, context_length=isl, batch_size=1)).ttft_ms
        rows.append({"model": mid, "tp": tp, "input": isl, "output": osl, "requests_per_s": r["qps"], "derived_batch": batch,
                     "published_itl_ms": r["itl_ms"], "predicted_tpot_ms": round(tpot, 2), "tpot_error": round(tpot / r["itl_ms"] - 1, 4),
                     "published_ttft_ms": r["ttft_ms"], "predicted_ttft_ms": round(ttft, 2), "ttft_error": round(ttft / r["ttft_ms"] - 1, 4)})
    light = [r for r in rows if r["requests_per_s"] == "2"]
    latency = {
        "source": RAW + SOURCES["trt_perf"][0], "note": "Published values are rounded to whole milliseconds.",
        "tpot_at_2_requests_per_s": summary([r["tpot_error"] for r in light]),
        "tpot_by_load": {q: summary([r["tpot_error"] for r in rows if r["requests_per_s"] == q]) for q in dict.fromkeys(r["requests_per_s"] for r in rows)},
        "tpot_all_rows": summary([r["tpot_error"] for r in rows]),
        "rows_where_kv_lab_is_faster_than_published": sum(r["tpot_error"] < 0 for r in rows),
        "ttft_at_2_requests_per_s": summary([r["ttft_error"] for r in light]),
        "rows": rows,
    }

    # 5: GPU table
    table = gpu_table(text["trt_gpus"])
    gpus = {}
    for gid, key in (("h100-sxm-80gb", "H100-SXM"), ("a100-sxm-80gb", "A100-SXM-80GB"), ("l40s-48gb", "L40S"), ("l4-24gb", "L4")):
        fields = {f: {"nvidia": v, "kv_lab": getattr(GPU_SPECS[gid], f), "difference_pct": round((getattr(GPU_SPECS[gid], f) / v - 1) * 100, 2)}
                  for f, v in table[key].items() if v}
        gpus[gid] = fields
    flat = [f["difference_pct"] for g in gpus.values() for f in g.values()]

    # Added check: share of DeepSeek-V3 weights read in one decode step, uniform routing
    total, routed = deepseek_params(v3)
    moe = {}
    for b in (1, 8, 64):
        touched = 1 - (1 - v3["n_activated_experts"] / v3["n_routed_experts"]) ** b
        want = (total - routed + routed * touched) / total
        got = active_expert_fraction(MODEL_SPECS["deepseek-v3-mla"], b)
        moe[f"batch_{b}"] = {"from_expert_sizes": round(want, 4), "kv_lab": round(got, 4), "kv_lab_over_by_pct": round((got / want - 1) * 100, 1)}

    checked = [m for m in models.values() if m["source"]]
    out = {
        "date": datetime.date.today().isoformat(),
        "repo": "https://github.com/MAZIYEkd/kv-lab",
        "repo_commit": git(repo, "rev-parse", "HEAD"),
        "repo_source_modified": bool(git(repo, "status", "--porcelain", "--", "kv_lab")),
        "headline": {
            "models": len(models), "models_with_a_source": len(checked),
            "models_with_the_publisher_as_source": sum(m["source_kind"] == "publisher" for m in checked),
            "models_with_every_checked_field_equal": sum(not m["different"] for m in checked),
            "fields_checked": sum(m["fields_checked"] for m in checked), "fields_different": sum(len(m["different"]) for m in checked),
            "kv_bytes_per_token_equal": sum(m["kv_bytes_equal"] for m in checked),
            "largest_parameter_count_difference_pct": max((m["params_difference_pct"] for m in checked), key=abs),
            "gpus": len(GPU_SPECS), "gpus_with_a_source": len(gpus), "gpu_fields_checked": len(flat),
            "gpu_fields_equal": sum(d == 0 for d in flat), "largest_gpu_difference_pct": max(flat, key=abs),
        },
        "models": models, "deepseek_v3_ratio": mla, "latency_against_nvidia": latency,
        "gpus": gpus,
        "unchecked": {"gpus_without_a_source": [g for g in GPU_SPECS if g not in gpus],
                      "gpu_fields": ["tdp_watts", "hourly_cost_usd", "interconnect"],
                      "model_fields": {"llama and deepseek": ["max_context"]},
                      "assumptions": "MFU 0.55 and bandwidth use 0.70 are fixed defaults, not datasheet values."},
        "deepseek_v3_weights_read_per_decode_step": {"note": "Added after the first look at physics.py.", **moe},
        "sources": [{"url": RAW + rel, "sha256": sha} for rel, sha in SOURCES.values()],
        "machine": {"python": platform.python_version(), "system": platform.system(), "arch": platform.machine(), "cpu_count": os.cpu_count()},
    }
    args.out.write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    print(json.dumps(out["headline"], indent=1))
    print(json.dumps(mla, indent=1))
    print(json.dumps({k: v for k, v in latency.items() if k != "rows"}, indent=1))
    print(json.dumps(moe))


if __name__ == "__main__":
    main()
