"""Production start-up: create tables, and seed demo data only into an EMPTY database.
(`python -m app.seed` wipes and reseeds; never run it against live data.)"""
from sqlalchemy import select, func
from .database import Base, engine, SessionLocal
from . import models as m

def main():
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        empty = not db.scalar(select(func.count()).select_from(m.Product))
    if empty:
        from . import seed
        print("bootstrap: empty database, seeding demo data"); seed.main()
    else:
        print("bootstrap: database already has data, skipping seed")

if __name__ == "__main__":
    main()
