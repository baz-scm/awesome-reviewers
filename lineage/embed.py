"""Embed text with bge-small (ONNX). usage: embed.py MODEL_DIR OUT.npy"""
import sys, numpy as np, onnxruntime as ort
from tokenizers import Tokenizer

class Model:
    def __init__(self, d):
        self.tok = Tokenizer.from_file(d + '/tokenizer.json')
        self.tok.enable_truncation(192)
        self.tok.enable_padding()
        self.s = ort.InferenceSession(d + '/model.onnx')
        self.names = {i.name for i in self.s.get_inputs()}

    def __call__(self, texts, bs=32):
        order = np.argsort([len(t) for t in texts])
        out = np.zeros((len(texts), 384), 'f4')
        for i in range(0, len(order), bs):
            ix = order[i:i + bs]
            e = self.tok.encode_batch([texts[j] for j in ix])
            f = dict(input_ids=np.array([x.ids for x in e]), attention_mask=np.array([x.attention_mask for x in e]))
            if 'token_type_ids' in self.names:
                f['token_type_ids'] = np.zeros_like(f['input_ids'])
            v = self.s.run(None, f)[0][:, 0]
            out[ix] = v / np.linalg.norm(v, axis=1, keepdims=True)
            if i % 3200 == 0: print(i, flush=True)
        return out

if __name__ == '__main__':
    from load import load, text
    lessons, disc = load()
    print(len(lessons), len(disc))
    np.save(sys.argv[2], Model(sys.argv[1])([text(d, lessons) for d in disc]))
