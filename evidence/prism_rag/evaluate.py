#!/usr/bin/env python3
"""Evaluate prism-rag, unmodified and untuned, on public data it was not built on.

Usage (Python 3.10+, needs `numpy` and `httpx`; the script never writes to the repo):

    git clone https://github.com/MAZIYEkd/prism-rag /tmp/prism-rag
    python3 -m venv /tmp/venv && /tmp/venv/bin/pip install numpy httpx
    /tmp/venv/bin/python -I evaluate.py --repo /tmp/prism-rag --data /tmp/prism-eval-data

Missing data files are downloaded into --data and checked against a pinned SHA-256.
Datasets (not redistributed here):
  SciFact  claims CC BY 4.0, abstracts ODC-By 1.0   https://github.com/allenai/scifact
  JSQuAD   v1.3 (JGLUE), CC BY-SA 4.0               https://github.com/yahoojapan/JGLUE

Definitions (binary relevance, macro-averaged over queries):
  NDCG@10    sum over relevant ranks r<=10 of 1/log2(r+1), over the best possible value
  Recall@10  relevant documents in the top 10 / all relevant documents
  MRR@10     1/rank of the first relevant document, 0 if none is in the top 10
  95% CI     percentile bootstrap over queries (verifier: over claims), 10,000 resamples
  Paired     same resampled queries for both systems; difference = system - BM25
"""
import argparse, datetime, hashlib, json, math, platform, random, subprocess, sys
import tarfile, time, urllib.request
from pathlib import Path

import numpy as np

SCIFACT = ("https://scifact.s3-us-west-2.amazonaws.com/release/latest/data.tar.gz",
           "11c621288d41ac144d29b13b0f8503b3820b7d6e8b1f6ff24dff335c196d76be")
JSQUAD = ("https://raw.githubusercontent.com/yahoojapan/JGLUE/main/datasets/jsquad-v1.3/valid-v1.3.json",
          "fb0a57a35281ff03bbe7f0e878cff5b577985fbe6fcb242e7e8ddb63d1c0ab11")
SEED, BOOT, K, JSQUAD_SAMPLE = 20261231, 10_000, 10, 500

# search() keyword arguments. hybrid_default passes nothing beyond the mode, i.e. the
# library defaults (RRF k=60, equal weights, reranker on, MMR off). hybrid_readme is the
# configuration behind the README table, which additionally turns MMR on (lambda=0.90).
SYSTEMS = {
    "bm25": dict(mode="bm25"),
    "dense": dict(mode="dense"),
    "hybrid_default": dict(mode="hybrid"),
    "hybrid_readme": dict(mode="hybrid", mmr_lambda=0.90),
}


def fetch(url, sha, dest):
    if not dest.exists():
        dest.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(url, timeout=120) as r:
            dest.write_bytes(r.read())
    got = hashlib.sha256(dest.read_bytes()).hexdigest()
    if got != sha:
        sys.exit(f"{dest}: sha256 {got} does not match the pinned {sha}")


def load_scifact(root):
    arc = root / "scifact.tar.gz"
    fetch(*SCIFACT, arc)
    out = {}
    with tarfile.open(arc) as t:  # read members in memory; nothing is extracted to disk
        for name in ("corpus", "claims_dev", "claims_train"):
            out[name] = [json.loads(l) for l in t.extractfile(f"data/{name}.jsonl")]
    return out


def load_jsquad(root):
    f = root / "jsquad-valid-v1.3.json"
    fetch(*JSQUAD, f)
    docs, queries = [], []
    for art in json.loads(f.read_text("utf-8"))["data"]:
        for p in art["paragraphs"]:
            title, sep, body = p["context"].partition("[SEP]")
            did = f"p{len(docs)}"
            docs.append((did, title.strip() if sep else "", (body if sep else title).strip()))
            queries += [(q["question"], {did}) for q in p["qas"]]
    return docs, queries


def metrics(ranked, rel):
    hits = [i for i, d in enumerate(ranked[:K], 1) if d in rel]
    ideal = sum(1 / math.log2(i + 1) for i in range(1, min(len(rel), K) + 1))
    return (sum(1 / math.log2(i + 1) for i in hits) / ideal, len(hits) / len(rel),
            1 / hits[0] if hits else 0.0)


def ci(samples):
    return [round(float(x), 4) for x in np.percentile(samples, [2.5, 97.5])]


def summarise(per_query):
    """per_query: {system: array[n_queries, 3]} -> means, CIs and paired differences."""
    n = len(next(iter(per_query.values())))
    idx = np.random.default_rng(SEED).integers(0, n, (BOOT, n))
    names = ("ndcg@10", "recall@10", "mrr@10")
    boot = {s: a[idx].mean(axis=1) for s, a in per_query.items()}
    res = {"systems": {s: {m: {"mean": round(float(a[:, j].mean()), 4), "ci95": ci(boot[s][:, j])}
                           for j, m in enumerate(names)} for s, a in per_query.items()},
           "paired_difference_vs_bm25": {}}
    base = per_query["bm25"]
    for s, a in per_query.items():
        if s == "bm25":
            continue
        d = a - base
        res["paired_difference_vs_bm25"][s] = {
            m: {"mean": round(float(d[:, j].mean()), 4), "ci95": ci(boot[s][:, j] - boot["bm25"][:, j]),
                "queries_better": int((d[:, j] > 1e-12).sum()),
                "queries_worse": int((d[:, j] < -1e-12).sum())}
            for j, m in enumerate(names)}
    return res


def retrieve(Engine, docs, queries, label):
    engine = Engine()
    t0 = time.perf_counter()
    for did, title, text in docs:
        engine.add_document(doc_id=did, title=title, text=text)
    info = {"index_seconds": round(time.perf_counter() - t0, 1), "mean_query_ms": {}}
    runs = {}
    for s, kw in SYSTEMS.items():
        t0 = time.perf_counter()
        runs[s] = [[h.doc_id for h in engine.search(q, top_k=K, **kw)] for q in queries]
        info["mean_query_ms"][s] = round((time.perf_counter() - t0) * 1000 / len(queries), 1)
        print(f"[{label}] {s}: {info['mean_query_ms'][s]} ms/query", flush=True)
    return runs, info


def score(runs, rels, keep=None):
    keep = range(len(rels)) if keep is None else keep
    return summarise({s: np.array([metrics(r[i], rels[i]) for i in keep]) for s, r in runs.items()})


def binary(y, p):
    """Positive class = CONTRADICT, i.e. what a hallucination detector should flag."""
    tp, fp = int((y & p).sum()), int((~y & p).sum())
    fn, tn = int((y & ~p).sum()), int((~y & ~p).sum())
    div = lambda a, b: a / b if b else 0.0
    rec, spec = div(tp, tp + fn), div(tn, tn + fp)
    return dict(accuracy=div(tp + tn, len(y)), balanced_accuracy=(rec + spec) / 2,
                precision=div(tp, tp + fp), recall=rec, specificity=spec,
                f1=div(2 * tp, 2 * tp + fp + fn)), dict(tp=tp, fp=fp, fn=fn, tn=tn)


def verify(claims, corpus, Verifier, Source):
    """One case per (claim, evidence abstract): the source is its gold rationale sentences.
    As in the repo's own benchmark, a case is flagged if any sub-claim is a hallucination."""
    verifier, gold, pred, group = Verifier(), [], [], []
    for g, c in enumerate(claims):
        for did, sets in c["evidence"].items():
            sents = sorted({i for s in sets for i in s["sentences"]})
            text = " ".join(corpus[int(did)]["abstract"][i].strip() for i in sents)
            rep = verifier.verify(f"{c['claim'].strip()} [1]", [Source(citation_id=1, text=text)])
            gold.append(sets[0]["label"] == "CONTRADICT")
            pred.append(rep.hallucinated_claims > 0)
            group.append(g)
    y, p, group = np.array(gold), np.array(pred), np.array(group)
    point, confusion = binary(y, p)
    members = [np.flatnonzero(group == g) for g in np.unique(group)]
    rng, boots = np.random.default_rng(SEED), {k: [] for k in point}
    for _ in range(BOOT):
        i = np.concatenate([members[j] for j in rng.integers(0, len(members), len(members))])
        for k, v in binary(y[i], p[i])[0].items():
            boots[k].append(v)
    always = binary(y, np.ones_like(y))[0]
    return {"n_pairs": len(y), "n_claims": len(members), "n_contradict": int(y.sum()),
            "n_support": int((~y).sum()), "confusion": confusion,
            "metrics": {k: {"value": round(v, 4), "ci95": ci(boots[k])} for k, v in point.items()},
            "baselines": {"always_flag_f1": round(always["f1"], 4),
                          "never_flag_accuracy": round(1 - always["accuracy"], 4)}}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--repo", type=Path, required=True, help="prism-rag checkout")
    ap.add_argument("--data", type=Path, required=True, help="download/cache directory, outside the repo")
    ap.add_argument("--out", type=Path, default=Path(__file__).resolve().parent / "results.json")
    a = ap.parse_args()
    repo = a.repo.resolve()
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(repo))
    from prism_rag.fusion import HybridRRFEngine
    from prism_rag.grounding import AtomicClaimVerifier, SourceChunk
    git = lambda *x: subprocess.check_output(["git", "-C", str(repo), *x], text=True).strip()

    sf = load_scifact(a.data)
    docs = [(str(d["doc_id"]), d["title"], " ".join(s.strip() for s in d["abstract"])) for d in sf["corpus"]]
    dev = sf["claims_dev"]
    runs, info = retrieve(HybridRRFEngine, docs, [c["claim"] for c in dev], "scifact")
    evid = [set(c["evidence"]) for c in dev]
    cited = [{str(x) for x in c["cited_doc_ids"]} for c in dev]
    with_ev = [i for i, e in enumerate(evid) if e]

    jdocs, jq = load_jsquad(a.data)
    jq = random.Random(SEED).sample(jq, JSQUAD_SAMPLE)
    jruns, jinfo = retrieve(HybridRRFEngine, jdocs, [q for q, _ in jq], "jsquad")

    corpus = {d["doc_id"]: d for d in sf["corpus"]}
    out = {
        "date": datetime.date.today().isoformat(),
        "repo": "https://github.com/MAZIYEkd/prism-rag",
        "repo_commit": git("rev-parse", "HEAD"),
        "repo_package_modified": bool(git("status", "--porcelain", "--", "prism_rag")),
        "python": platform.python_version(), "numpy": np.__version__,
        "seed": SEED, "bootstrap_resamples": BOOT,
        "system_search_kwargs": SYSTEMS,
        "retrieval": {
            "scifact_dev_evidence": {
                "role": "primary", "dataset": "SciFact dev", "source": SCIFACT[0], "sha256": SCIFACT[1],
                "licence": "claims CC BY 4.0; abstracts ODC-By 1.0", "n_documents": len(docs),
                "n_queries": len(with_ev), "relevant": "abstracts annotated SUPPORT or CONTRADICT",
                **info, **score(runs, evid, with_ev)},
            "scifact_dev_cited": {
                "role": "secondary", "dataset": "SciFact dev, all claims", "n_documents": len(docs),
                "n_queries": len(dev), "relevant": "all cited_doc_ids, with or without evidence",
                **score(runs, cited)},
            "jsquad_valid": {
                "role": "secondary", "dataset": "JSQuAD v1.3 validation (Japanese)", "source": JSQUAD[0],
                "sha256": JSQUAD[1], "licence": "CC BY-SA 4.0", "n_documents": len(jdocs),
                "n_queries": len(jq), "relevant": "the one paragraph the question was written from",
                "sampling": f"simple random sample of {JSQUAD_SAMPLE} from 4,442 questions, fixed seed",
                **jinfo, **score(jruns, [r for _, r in jq])},
        },
        "claim_verifier": {
            "task": "SUPPORT vs CONTRADICT given gold rationale sentences; positive = CONTRADICT",
            "scifact_dev": {"role": "primary", **verify(dev, corpus, AtomicClaimVerifier, SourceChunk)},
            "scifact_train": {"role": "secondary (larger n; nothing was trained on it)",
                              **verify(sf["claims_train"], corpus, AtomicClaimVerifier, SourceChunk)},
        },
    }
    a.out.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", "utf-8")
    print(f"wrote {a.out}")


if __name__ == "__main__":
    main()
