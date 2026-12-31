"""Local T-050 experiment. One SQLite file per synthetic receiving owner.
There is no network, payment, real mandate, external queue or replay sender."""
from contextlib import closing
from hashlib import sha256
import json
from pathlib import Path
import sqlite3

def encode(value):
    return json.dumps(value,sort_keys=True,separators=(',',':')).encode()

def digest(value):
    return sha256(encode(value)).hexdigest()

# The proposed correction is bound to a particular computation and G7 source.
# The instructor may vary the request, never the independent required population.
required = frozenset(['modeller','record owner','reader','affected operator'])
lawful = frozenset(['inspect retained evidence','refer to independent reviewer'])

def proposal(calculation=None):
    here=Path(__file__).resolve().parent
    def pin(file):
        return sha256((here/file).read_bytes()).hexdigest()
    return dict(id='return-01',branch='main',app='Multiverse',
        revision=pin('../../../../stdo_app_builder.json'),
        calculation=sha256(calculation.read_bytes()).hexdigest() if calculation else pin('../calculation/Amount.lean'),source=pin('../observe/fixtures/receipt.json'),
        goal='Correct a mistaken attribution without changing the original.',
        means='Submit an isolated replay comparison for examination.',
        parties=sorted(required),alternatives=sorted(lawful),issuer='local examiner',
        executor='local writer',recipient='review office',scope='propose only',
        payload={'event':'P.in','proposal':'Keep selected when no producer is disclosed.',
                 'control':{'quantity':1250,'unit':'MMBtu','amountCents':425000}},
        challenge='independent appeal desk',deadline=9,fallback='protect and refer',expiry=6)


def approval(request,epoch=1,at=3):
    return dict(subject=digest(request),actor='local examiner',event='hearing-'+str(epoch),
        epoch=epoch,at=at,kind='hypothetical human decision',permitted=True)

def eligible(request,event,facts):
    """Synthetic premises only. The accepting transaction reads its own register."""
    if not facts['objective']:
        return 'return goal'
    if (set(request['parties']) != required or set(request['alternatives']) != lawful
            or not facts['protected'] or not facts['means']):
        return 'refer'
    if (not event or event.get('subject')!=digest(request) or event.get('permitted') is not True
            or not facts['authenticated'] or not facts['mandated']
            or not facts['grant'] or not event['at']<=facts['now']<request['expiry']):
        return 'withheld'
    return 'eligible in fixture'

def create(path,request,event):
    with closing(sqlite3.connect(path)) as db, db:
        db.executescript('''
        CREATE TABLE policy (singleton INTEGER PRIMARY KEY CHECK(singleton=1),
            execute INTEGER, inspect INTEGER, protect INTEGER, epoch INTEGER,
            clock INTEGER, subject TEXT, witness TEXT);
        CREATE TABLE admissions (id TEXT PRIMARY KEY, request TEXT NOT NULL, at_time INTEGER,
            payload BLOB NOT NULL, witness BLOB NOT NULL, epoch INTEGER);
        CREATE TABLE events (position INTEGER PRIMARY KEY, request TEXT NOT NULL,
            kind TEXT, actor TEXT, at_time INTEGER, evidence TEXT, case_id TEXT NOT NULL);
        ''')
        # The test owner preloads a specific hypothetical event, separately
        # from the copy held by the outbox. No real human decision is made.
        assert event==approval(request)
        db.execute('INSERT INTO policy VALUES(1,1,1,0,1,4,?,?)',(digest(request),digest(event)))

def advance(path,time):
    with closing(sqlite3.connect(path)) as db, db:
        if type(time) is not int or db.execute(
                'UPDATE policy SET clock=? WHERE clock<=?',(time,time)).rowcount!=1:
            raise ValueError('Receiver time cannot go backwards')

def policy(path,*,execute,inspect,protect=False):
    with closing(sqlite3.connect(path)) as db, db:
        db.execute('''UPDATE policy SET execute=?, inspect=?, protect=?,
            epoch=epoch+(execute<>?), witness=CASE WHEN execute<>? THEN NULL ELSE witness END''',
            (execute,inspect,protect,execute,execute))

def select_source(path,request):
    with closing(sqlite3.connect(path)) as db, db:
        db.execute('UPDATE policy SET epoch=epoch+1,subject=?,witness=NULL',(digest(request),))

def register(path,request,event):
    # Separate test owner action. Re-grant alone cannot re-issue the old hearing.
    with closing(sqlite3.connect(path)) as db, db:
        db.execute('BEGIN IMMEDIATE')
        execute,epoch,now,subject=db.execute('SELECT execute,epoch,clock,subject FROM policy').fetchone()
        if not execute or digest(request)!=subject or event!=approval(request,epoch,now):
            return 'withheld'
        db.execute('UPDATE policy SET witness=?',(digest(event),))
        return 'registered'

def accept(path,request,event):
    # Only the proposed request and a reference to its decision cross this
    # boundary. Sender-provided time, authentication or mandate cannot.
    with closing(sqlite3.connect(path)) as db, db:
        db.execute('BEGIN IMMEDIATE')
        enabled,epoch,now,subject,witness=db.execute(
            'SELECT execute,epoch,clock,subject,witness FROM policy').fetchone()
        if (not enabled or subject!=digest(request) or not event or not witness
                or digest(event)!=witness or event['epoch']!=epoch):
            return 'withheld'
        facts=dict(objective=True,means=True,protected=True,authenticated=True,
                   mandated=True,grant=bool(enabled),now=now)
        if eligible(request,event,facts)!='eligible in fixture':
            return 'withheld'
        old=db.execute('SELECT request FROM admissions WHERE id=?',(request['id'],)).fetchone()
        if old:
            return 'same request' if old[0]==digest(request) else 'conflict'
        db.execute('INSERT INTO admissions VALUES(?,?,?,?,?,?)',
                   (request['id'],digest(request),now,encode(request),encode(event),epoch))
        return 'accepted'

def inspect(path,request,reader,*,online=True):
    if not online or reader!='local inspector':
        return {'state':'unknown'}
    with closing(sqlite3.connect(path.resolve().as_uri()+'?mode=ro',uri=True)) as db:
        db.execute('BEGIN')
        if not db.execute('SELECT inspect FROM policy').fetchone()[0]:
            return {'state':'unknown'}
        row=db.execute('SELECT request,at_time FROM admissions WHERE id=?',(request['id'],)).fetchone()
        if row is None or row[0]!=digest(request):
            return {'state':'unknown'}
        return {'state':'accepted','subject':row[0],'owner':'review office','at':row[1]}

def reconcile(path,request,answer,reader,*,online=True):
    # Current comes only from a new authorised receiver inspection. A sender
    # supplied receipt or a previous cache hit cannot substitute for it.
    current=inspect(path,request,reader,online=online)
    if (current.get('state')=='accepted' and answer==current
            and current['subject']==digest(request) and current['owner']==request['recipient']):
        return 'accepted once'
    return 'unknown'


def challenge(path,request,kind,actor,now,evidence):
    # Protect recourse on the retained subject, even after a live source update.
    with closing(sqlite3.connect(path)) as db, db:
        db.execute('BEGIN IMMEDIATE')
        clock,protect=db.execute('SELECT clock,protect FROM policy').fetchone()
        row=db.execute('SELECT request,payload FROM admissions WHERE id=?',(request['id'],)).fetchone()
        if not row or row[0]!=digest(request) or row[1]!=encode(request) or now!=clock:
            return 'withheld'
        if kind=='protect':
            if actor!='safeguard' or not protect:
                return 'withheld'
        elif kind=='correct':
            if (actor!=request['challenge'] or type(evidence) is not int or not db.execute(
                '''SELECT 1 FROM events d WHERE d.request=? AND d.kind='dispute'
                AND d.position=? AND d.at_time<=? AND NOT EXISTS
                (SELECT 1 FROM events c WHERE c.request=d.request AND c.kind='correct'
                AND c.evidence=CAST(d.position AS TEXT))''',(row[0],evidence,clock)).fetchone()):
                return 'withheld'
        elif kind!='dispute':
            return 'withheld'
        entry=db.execute('INSERT INTO events(request,kind,actor,at_time,evidence,case_id) VALUES(?,?,?,?,?,?)',
                       (row[0],kind,actor,clock,evidence,request['id']))
        return entry.lastrowid

def recover(path,current,reader):
    """The synthetic inspector may recover the admitted case for a known ID.
    A current source can locate its predecessor but cannot replace its terms."""
    if reader!='local inspector':
        return None
    with closing(sqlite3.connect(path.resolve().as_uri()+'?mode=ro',uri=True)) as db:
        db.execute('BEGIN')
        allowed,subject=db.execute('SELECT inspect,subject FROM policy').fetchone()
        if not allowed:
            return None
        row=db.execute('SELECT request,payload FROM admissions WHERE id=?',(current['id'],)).fetchone()
        if not row or digest(current) not in (subject,row[0]):
            return None
        admitted=json.loads(row[1])
        if digest(admitted)!=row[0] or admitted['id']!=current['id']:
            return None
        return admitted

def duty(path,request,now,reader,*,through=None):
    """Answer at an owner time and a ledger prefix. Time alone is an open cut
    while the clock is still on that tick. A returned prefix can be replayed."""
    unknown={'state':'unknown'}
    if reader!='local inspector' or type(now) is not int:
        return unknown
    with closing(sqlite3.connect(path.resolve().as_uri()+'?mode=ro',uri=True)) as db:
        db.execute('BEGIN')
        subject,clock,allowed=db.execute('SELECT subject,clock,inspect FROM policy').fetchone()
        if not allowed:
            return unknown
        row=db.execute('SELECT request,payload,at_time FROM admissions WHERE id=?',(request['id'],)).fetchone()
        if not row or digest(request) not in [row[0],subject] or not row[2]<=now<=clock:
            return unknown
        terms=json.loads(row[1])
        if digest(terms)!=row[0]:
            return unknown
        events=db.execute('''SELECT position,kind,at_time,evidence FROM events
                          WHERE request=? AND at_time<=? ORDER BY position''',(row[0],now)).fetchall()
    if through is not None:
        if type(through) is not int or (through!=0 and not any(e[0]==through for e in events)):
            return unknown
        events=[e for e in events if e[0]<=through]
    open_cases={str(i) for i,k,_,_ in events if k=='dispute'}
    corrections={r for _,k,_,r in events if k=='correct'}
    late=sorted(r for _,k,t,r in events if k=='correct' and t>=terms['deadline'])
    return {'subject':row[0],'at':now,'through':events[-1][0] if events else 0,
            'disputes':len(open_cases),'pending':sorted(open_cases-corrections),'correctedLate':late,
            'overdue':bool(open_cases-corrections) and now>=terms['deadline'],
            'challenge':terms['challenge'],'fallback':terms['fallback']}

def trace(path):
    with closing(sqlite3.connect(path.resolve().as_uri()+'?mode=ro',uri=True)) as db:
        return dict(admissions=db.execute('SELECT id,request,at_time,epoch FROM admissions').fetchall(),
                    events=db.execute('SELECT position,kind,actor,at_time,evidence,request FROM events ORDER BY position').fetchall())
