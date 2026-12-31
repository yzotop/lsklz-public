"""Локальные учебные опыты. python3 practice.py 5 или python3 practice.py all"""
import asyncio
import itertools
import sqlite3
import sys
import tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier


def search(n):
    if n == 1:
        for order in itertools.permutations("CBAD"):
            people = sorted(x for x in order if x != "D")
            doc = sorted(x for x in order if x == "D")
            assert (doc + people)[:3] == ["D", "A", "B"]
            assert people[:3] == ["A", "B", "C"]
        return "24 порядка, два намерения"
    if n == 2:
        def score(rows):
            best = {}
            for key, sim, bonus in rows:
                if sim >= 300:
                    best[key] = max(best.get(key, 0), sim + bonus)
            return sorted(best, key=lambda x: (-best[x], x))
        rows = [('A', 299, 100), ('B', 300, 100), ('C', 350, 0)]
        assert score(rows) == score(rows + [rows[1]]) == ['B', 'C']
        assert score(rows + [("C", 410, 0)]) == ['C', 'B']
        return "Порог и повтор окна"
    if n == 3:
        claim = 'Выпуск одобрен.'
        text = 'x' * 259 + '\n' + claim

        def verify(body, version=7, pos=260, access=True):
            return (access and version == 7 and 0 <= pos < len(body)
                    and (not pos or body[pos-1] == '\n')
                    and body[pos:].splitlines()[0] == claim)
        assert claim not in text[:250] and verify(text)
        assert not any([verify(text, pos=259), verify(text, access=False),
                        verify(text.replace('одобрен', 'не одобрен')), verify(text, 6)])
        return "Сверена полная строка, версия, позиция и доступ"
    docs = [('A', 8, 10, True), ('B', 10, 12, True),
            ('C', 12, 15, True), ('D', 9, 14, False)]
    for order in itertools.permutations(docs):
        for hour, expected in [(11, ['B']), (12, ['C']), (16, [])]:
            assert [v for v, a, b, ok in order if ok and a <= hour < b] == expected
    return "24 порядка × 3 момента"


async def shared_read():
    pending, calls = {}, Counter()
    release = asyncio.Event()
    ready = asyncio.Event()
    active = peak = 0

    async def load(k):
        nonlocal active, peak
        calls[k] += 1
        active += 1
        peak = max(active, peak)
        if active == 2:
            ready.set()
        await release.wait()
        active -= 1
        return k

    async def read(k):
        if k not in pending:
            pending[k] = asyncio.create_task(load(k))
            pending[k].add_done_callback(lambda task: pending.pop(k, None))
        return await asyncio.shield(pending[k])

    readers = [asyncio.create_task(read('a')) for _ in range(32)]
    other = asyncio.create_task(read('b'))
    await asyncio.wait_for(ready.wait(), 3)
    readers[0].cancel()
    release.set()
    results = await asyncio.gather(*readers, return_exceptions=True)
    assert isinstance(results[0], asyncio.CancelledError)
    assert results.count('a') == 31 and await other == 'b'
    assert peak == 2 and calls == {'a': 1, 'b': 1} and not pending
    return f'Вызовы {dict(calls)}, пик {peak}, успешных читателей A — 31'


def database(n, path):
    db = sqlite3.connect(path)
    db.execute('create table events(k text primary key, v integer)')
    db.execute('create table budget(id integer primary key, free integer)')
    db.execute('insert into budget values(1,?)', ({12: 50, 15: 8}.get(n, 1),))
    db.commit()

    def race(*commands):
        gate = Barrier(2)

        def worker(command):
            conn = sqlite3.connect(path, timeout=5)
            try:
                gate.wait(timeout=5)
                with conn:
                    return conn.execute(command).rowcount
            finally:
                conn.close()
        with ThreadPoolExecutor(2) as pool:
            return sorted(pool.map(worker, commands))

    def reopen():
        db.commit()
        db.close()
        return sqlite3.connect(path)

    def remaining():
        return db.execute('select free from budget').fetchone()[0]

    try:
        if n == 5:
            db.executemany("insert into events values (?,1)", [('101',), ('103',)])
            db = reopen()
            seen = {int(r[0]) for r in db.execute('select k from events')}
            cursor = 100
            while cursor+1 in seen:
                cursor += 1
            assert cursor == 101
            for key in range(cursor+1, 104):
                db.execute("insert or ignore into events values (?,1)", (str(key),))
            db = reopen()
            assert db.execute('select count(*) from events').fetchone()[0] == 3
            return "Позиция 101, повтор 102 и 103, три уникальных эффекта"
        if n == 8:
            claim = "insert or ignore into events values ('K',2)"
            assert race(claim, claim) == [0, 1]
            db = reopen()
            assert db.execute(claim).rowcount == 0
            saved = db.execute("select v from events where k='K'").fetchone()[0]
            assert saved == 2 and saved != 3
            return "Две заявки, одна вставка. Версия 3 конфликтует с сохранённой 2"
        if n == 10:
            db.execute('create table notices(k text primary key)')
            for keys, expected in [('AAC', 0), ('ABC', 3)]:
                status = 'pending'
                try:
                    with db:
                        for k in keys:
                            db.execute('insert into events values (?,1)', (k,))
                            db.execute('insert into notices values (?)', (k,))
                    status = 'committed'
                except sqlite3.IntegrityError:
                    status = 'failed'
                assert status == ('committed' if expected else 'failed')
                assert db.execute('select count(*) from notices').fetchone()[0] == expected
                assert db.execute('select count(*) from events').fetchone()[0] == expected
            return "Ошибка на второй вставке → 0 строк. Контроль → 3"
        if n == 11:
            # Отдельная таблица моделирует журнал получателя.
            db.execute('create table receiver(k text primary key)')
            for k in ['102A', '102B']:
                db.execute('insert into receiver values (?)', (k,))
            db.execute("insert into events values ('102A',1)")
            db = reopen()
            assert db.execute("insert or ignore into receiver values ('102B')").rowcount == 0
            db.execute("insert into events values ('102B',1)")
            assert list(db.execute('select k from receiver order by k')) == list(
                db.execute('select k from events order by k')) == [('102A',), ('102B',)]
            return "Повтор B, два эффекта и две квитанции. Сеть не моделируется"
        if n in (12, 15, 17):
            amount = {12: 30, 15: 8, 17: 1}[n]
            reserve = f'update budget set free=free-{amount} where id=1 and free>={amount}'
            if n == 15:
                db.execute('create table requests(k text primary key)')
                db.execute('''create trigger allocate after insert on requests begin
                    update budget set free=free-8 where id=1 and free>=8;
                    select case when changes()=0 then raise(abort,'insufficient budget') end;
                    insert into events values(new.k,0);
                end''')
                # A guarded INSERT takes the SQLite write lock before reading the balance.
                claim = "insert into requests select ? where exists(select 1 from budget where id=1 and free>=8)"
                commands = [claim.replace('?', "'" + key + "'") for key in ('June/K','June/L')]
                assert race(*commands) == [0, 1]
                assert db.execute('select count(*) from events').fetchone()[0] == 1
            else:
                assert race(reserve, reserve) == [0, 1]
            if n == 12:
                assert remaining() == 20
                for size, count, cap, ok in [(30,10,500,True),(31,1,500,False),
                                              (1,11,500,False),(25,2,50,True),(25,2,49,False)]:
                    assert (size <= 30 and count <= 10 and size*count <= cap) == ok
                return "Один резерв, осталось 20. Проверены три границы"
            if n == 15:
                with db:
                    winner = db.execute('select k from events').fetchone()[0]
                    db.execute("insert into budget values(2,8)")
                db = reopen()
                assert winner in ('June/K', 'June/L')
                settle = "update events set v=8 where k in (select k from requests) and v=0"
                assert race(settle, settle) == [0, 1]
                assert list(db.execute('select free from budget order by id')) == [(0,), (8,)]
                return "Июньский резерв подтверждён раз, июль без списаний"
            with db:
                db.execute("insert into events values('slot',0)")
                db.execute("""create trigger refund after update of v on events
                    when old.v=0 and new.v=1 begin
                    update budget set free=free+1 where id=1; end""")
            clean = "update events set v=1 where k='slot' and v=0"
            finish = "update events set v=2 where k='slot' and v=0"
            assert race(clean, clean) == [0, 1] and remaining() == 1
            with db:
                db.execute(reserve)
                db.execute("update events set v=0 where k='slot'")
            assert race(clean, finish) == [0, 1]
            status = db.execute('select v from events').fetchone()[0]
            assert remaining() == int(status == 1)
            return "Две очистки, один возврат. В гонке с завершением один победитель"
        with sqlite3.connect(path) as reader:
            def latest(c):
                return c.execute('select max(v) from events').fetchone()[0]
            db.execute("insert into events values('a',1)")
            db.commit()
            db.execute("insert into events values('b',2)")
            db.execute('savepoint draft')
            db.execute("insert into events values('c',3)")
            db.execute('rollback to draft')
            assert latest(db) == 2 and latest(reader) == 1
            db.commit()
            assert latest(reader) == 2
            try:
                with db:
                    db.execute("insert into events values('c',3)")
                    db.execute("insert into events values('c',3)")
            except sqlite3.IntegrityError:
                pass
            assert latest(reader) == 2
        reader.close()
        return "До фиксации 2 и 1, после ошибки выпуска сохранена 2"
    finally:
        db.close()


def run(n):
    if n <= 4:
        return search(n)
    if n == 6:
        def validate(step, date_ok, confirmed):
            if step != 'publish':
                return 'step', 4
            if not date_ok:
                return 'date', 4
            return ('ok', 5) if confirmed == step else ('approval', 4)
        assert validate('bad', False, '') == ('step', 4)
        assert validate('publish', False, '') == ('date', 4)
        assert validate('publish', True, 'edit') == ('approval', 4)
        assert validate('publish', True, 'publish') == ('ok', 5)
        return "Отказы сохраняют v4, положительный контроль выпускает v5"
    if n == 7:
        events = [(1,'u','A',2),(2,'u','B',1),(3,'u','C',-1),(4,'v','D',9),(1,'u','A',2)]
        for order in itertools.permutations(events):
            unique = set(order)
            scores = Counter()
            for _, user, article, points in unique:
                if user == 'u':
                    scores[article] += points
            assert sorted(scores, key=lambda k: (-scores[k], k))[:3] == list('ABC')
        return "120 перестановок с идентичным повтором. Конфликт ID проверяется в редакторе"
    if n == 9:
        return asyncio.run(shared_read())
    if n == 13:
        plans = [(4*a+6*b+10*c, a+b+c) for a,b,c in itertools.product(range(17), repeat=3)]
        best = {0: 0}
        for v in range(1, 67):
            best[v] = min((best.get(v-p, 100)+1 for p in (4,6,10)))
        for need in range(1, 64):
            oracle = min(p for p in plans if p[0] >= need)
            assert oracle == min((v, k) for v,k in best.items() if v>=need and k<100)
        return "63 входа совпали с полным перебором"
    if n == 14:
        remote = {}
        def submit(key, lose_reply):
            remote.setdefault(key, 'done')
            return None if lose_reply else remote[key]
        def decide(result):
            return {None: 'reconcile', 'failed': 'release', 'done': 'settle'}[result]
        assert decide(submit('A', True)) == 'reconcile'
        assert decide(remote.get('A')) == 'settle'
        assert decide('failed') == 'release'
        assert submit('A', False) == 'done' and len(remote) == 1
        return 'После потери ответа сверка нашла один эффект'
    if n in (16, 19):
        ref = [(101,'A',50),(102,'A',80),(103,'B',50)]
        wrong = [ref[1],ref[2],ref[2]]
        swapped = [(101,'B',50),ref[1],(103,'A',50)]
        for rows in (wrong, swapped):
            assert sum(r[2] for r in rows) == 180 and Counter(rows) != Counter(ref)
        assert Counter(reversed(ref)) == Counter(ref)
        assert (180 - 80 + 50) / 3 == 50
        return "Две ошибки с тем же итогом. Исправление 102 меняет среднее с 60 на 50"
    with tempfile.TemporaryDirectory() as folder:
        return database(n, Path(folder) / 'lab.db')


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Запустите без -O для выполнения проверок')
    if len(sys.argv) != 2 or sys.argv[1] not in ['all', *map(str, range(1,20))]:
        raise SystemExit('python3 practice.py 1..19 | all')
    for number in range(1,20) if sys.argv[1] == 'all' else [int(sys.argv[1])]:
        print(number, run(number))
