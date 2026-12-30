# Lineage of primitives

A zoomable map of the reviewer corpus in `_reviewers/`. Languages are the roots at the centre, 100
primitives form the first ring, and every review discussion is a leaf placed by date.

- `ontology.py`: families, primitives, how each is recognised, and the reasoned links between them.
  Edit this file to change what the map claims.
- `classify.py`: assigns discussions to primitives from wording and embedding similarity.
- `build.py`: layout, cross-repository neighbours, link witnesses, data files. A reasoned link is kept
  only when at least two discussions touch both ends.
- `site/`: the page. Its data files are generated and not committed.

## Build

Needs `numpy`, `onnxruntime`, `pyyaml` and `tokenizers<1`, plus `tokenizer.json` and an ONNX
`model.onnx` of `bge-small-en-v1.5` in a folder.

    python3 embed.py MODEL_DIR emb.npy          # about ten minutes on four cores
    python3 build.py MODEL_DIR emb.npy site     # about two minutes
    python3 -m http.server -d site 8123
