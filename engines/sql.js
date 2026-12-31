onmessage = async ({ data: { code, tables, expected, alt, altResult, extra } }) => {
  try {
    let SQL = await initSqlJs();
    const execute = (src, want, call) => {
      let db = new SQL.Database();
      try {
        db.run(src);
        let r = db.exec(code),
          o = r.at(-1);
        if (!o && extra) {
          const stmt = db.prepare(code);
          try { if (stmt.getColumnNames().length === 4) o = {values: []}; }
          finally { stmt.free(); }
        }
        if (!o) throw Error("Верни результат через SELECT");
        let pass = JSON.stringify(o.values) === JSON.stringify(want);
        let display = (rows) =>
          rows
            .slice(0, 12)
            .map((row) =>
              row.map((v) => (v === null ? "NULL" : v)).join("  |  "),
            )
            .join("\n")
            .slice(0, 1000) || "∅";
        return {
          pass,
          actual: display(o.values),
          expected: display(want),
          call,
        };
      } finally {
        db.close();
      }
    };
    let results = [execute(tables, expected, "Исходная таблица")];
    if (alt) results.push(execute(alt, altResult, "Изменённые данные"));
    for (const [label, rows] of extra || [])
      results.push(execute(tables + "INSERT INTO rides VALUES " + rows, [], label));
    postMessage({ ok: results.every((r) => r.pass), results, log: "" });
  } catch (e) {
    postMessage({ ok: false, log: String(e) });
  }
};
