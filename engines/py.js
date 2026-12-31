onmessage = async ({ data: { code, cases } }) => {
  let log = "";
  try {
    Sk.configure({
      output: (s) => {
        if (log.length > 3000) throw Error("Слишком много вывода");
        log += s;
      },
      read: (p) => {
        let t = Sk.builtinFiles.files[p];
        if (!t) throw Error("Нет модуля " + p);
        return t;
      },
      __future__: Sk.python3,
      execLimit: 3000,
    });
    let checks = cases
      .map(
        ([call, value], i) => `
try:
    _answer = ${call}
    _ok${i} = (_answer == ${value})
    _val${i} = repr(_answer)[:130]
except Exception as _error:
    _ok${i} = False
    _val${i} = str(_error)[:130]
`,
      )
      .join("\n");
    let mod = await Sk.misceval.asyncToPromise(() =>
      Sk.importMainWithBody("<lSKLZ>", false, code + "\n" + checks, true),
    );
    let results = cases.map(([call, value], i) => ({
      call,
      expected: String(value),
      actual: String(mod.$d["_val" + i].v),
      pass: !!mod.$d["_ok" + i].v,
    }));
    postMessage({ ok: results.every((r) => r.pass), results, log });
  } catch (e) {
    postMessage({ ok: false, log: log + "\n" + String(e) });
  }
};
