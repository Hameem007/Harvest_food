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
    sync_admin()
    sync_viewer()

def sync_viewer():
    import os
    from .security import hash_password
    email = os.getenv("VIEWER_EMAIL", "demo@harvestfood.demo").strip().lower()
    password = os.getenv("VIEWER_PASSWORD", "demo1234").strip()
    with SessionLocal() as db:
        v = db.scalar(select(m.Customer).where(func.lower(m.Customer.email) == email))
        if not v:
            v = m.Customer(name="Demo Viewer"); db.add(v)
        if v.role == "admin":
            print("bootstrap: VIEWER_EMAIL belongs to the admin; viewer not created"); return
        v.email = email; v.role = "viewer"; v.password_hash = hash_password(password)
        db.commit()
    print(f"bootstrap: read-only demo login ready for {email}")

def sync_admin():
    """Make the admin account match ADMIN_EMAIL / ADMIN_PASSWORD on every start,
    so the owner can change (or recover) the password from the host's env settings."""
    import os
    from . import config
    from .security import hash_password
    if not os.getenv("ADMIN_PASSWORD"):
        return  # local runs keep whatever the seed created
    email = config.ADMIN_EMAIL.strip().lower()
    with SessionLocal() as db:
        admin = db.scalar(select(m.Customer).where(func.lower(m.Customer.email) == email))
        if not admin:
            admin = db.scalar(select(m.Customer).where(m.Customer.role == "admin"))
        if not admin:
            admin = m.Customer(name="Admin", role="admin"); db.add(admin)
        admin.email = email; admin.role = "admin"
        admin.password_hash = hash_password(config.ADMIN_PASSWORD.strip())
        db.commit()
    print(f"bootstrap: admin login set for {email}")

if __name__ == "__main__":
    main()
