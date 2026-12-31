onmessage = async ({ data: { code, tables, expected, alt, altResult } }) => {
  try {
    let SQL = await initSqlJs();
    const execute = (src, want, call) => {
      let db = new SQL.Database();
      try {
        db.run(src);
        let r = db.exec(code),
          o = r.at(-1);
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
    if (alt)
      results.push(
        execute(
          alt,
          altResult,
          tables.includes("CREATE TABLE items")
            ? "Новый оплаченный заказ №13 на 3"
            : "Новый оплаченный заказ №6 на 30 в A" +
                (alt.includes('6,"app"') ? " с меткой app" : " без меток"),
        ),
      );
    postMessage({ ok: results.every((r) => r.pass), results, log: "" });
  } catch (e) {
    postMessage({ ok: false, log: String(e) });
  }
};
