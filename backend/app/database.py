from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from . import config

class Base(DeclarativeBase):
    pass

import re
SCHEMA = config.DB_SCHEMA  # Postgres only: keep this app's tables in their own schema (safe on a shared database)
if config.DATABASE_URL.startswith("sqlite"):
    kwargs = {"connect_args": {"check_same_thread": False}}
elif SCHEMA:
    assert re.fullmatch(r"[a-z_][a-z0-9_]*", SCHEMA), "DB_SCHEMA must be a simple lowercase identifier"
    kwargs = {"pool_pre_ping": True, "connect_args": {"options": f"-csearch_path={SCHEMA}"}}
else:
    kwargs = {"pool_pre_ping": True}
engine = create_engine(config.DATABASE_URL, **kwargs)

if SCHEMA and not config.DATABASE_URL.startswith("sqlite"):
    from sqlalchemy import text
    with engine.begin() as conn:
        conn.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{SCHEMA}"'))

if config.DATABASE_URL.startswith("sqlite"):
    from sqlalchemy import event

    @event.listens_for(engine, "connect")
    def _sqlite_fk_on(dbapi_conn, _):
        # SQLite ignores ON DELETE CASCADE unless this is on; without it deleted
        # products leave orphan reviews that a new product reusing the id inherits.
        dbapi_conn.execute("PRAGMA foreign_keys=ON")
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def db_kind():
    return "postgresql" if "postgres" in config.DATABASE_URL else "sqlite"
