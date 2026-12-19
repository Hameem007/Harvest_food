"""Idempotent clean seed: `python -m app.seed` drops demo catalog/content and reseeds.
All copy original/demo. Orders/leads/customers (except demo admin) cleared for a clean reset."""
import re, random
from datetime import datetime, timezone, timedelta
from .database import Base, engine, SessionLocal
from . import models as m, config
from .data import COLLECTIONS, BRANDS, CATALOG
from .settings_service import seed_settings
from .security import hash_password
def slugify(s): return re.sub(r"[^a-z0-9]+","-",s.lower()).strip("-")
VENDORS=[b[1] for b in BRANDS]
CAT_NOTES={"ghee-oil":("slow-made fats and cold-pressed oils","aroma and a clean finish"),"khejurer-gur":("date-palm jaggery tapped in winter","a deep caramel sweetness"),"dates-gur-molasses-jaggery":("dates and traditional sweeteners","natural sweetness without refining"),"spices":("whole and ground spices","bright colour and honest heat"),"butter-spread":("butter and nut spreads","a rich, spoonable texture"),"functional-food":("seeds, powders and everyday wellness staples","simple ingredients for daily routines"),"pickle":("small-batch pickles","tang, heat and mustard-oil depth"),"nuts-seeds":("nuts, seeds and dried fruit","crunch with nothing unnecessary added"),"honey":("raw and single-flower honey","floral flavour, never over-heated"),"whole-grain":("rice, flour and pulses","the grain kept as whole as we can"),"dry-fish":("sun-dried fish","clean drying and careful sorting"),"beverage":("tea","a clear, full cup")}
NAMES=["Rahima K.","Tanvir H.","Sharmin A.","Arif C.","Nusrat J.","Mahmud S.","Farzana R.","Imran K.","Sabrina T.","Rashed M.","Priya D.","Hasan U."]
REVIEW_TEXT=[("Tastes like home","We finished the first pack faster than expected and ordered again. Packing was neat and delivery was on time."),("Good quality","You can tell it is not bulk filler. Flavour is clean and the jar was sealed properly."),("Will reorder","My mother approved, which is the real test in our house. Price feels fair for the quality."),("Fresh and honest","No strange smell, no excess oil on top. Exactly what the description promised."),("Family favourite","Now a regular in our weekly cooking. The kids like it too."),("Solid","Four stars only because I want a bigger size. Otherwise very happy.")]
def main():
    Base.metadata.create_all(engine); db=SessionLocal(); rng=random.Random(42)
    for model in (m.Review,m.WishlistItem,m.Address,m.OtpCode,m.Order,m.Lead,m.Content,m.Coupon,m.Product,m.Collection,m.Brand,m.Customer):
        db.query(model).delete()
    db.commit()
    cols={}
    for i,(slug,name,nav,hue) in enumerate(COLLECTIONS):
        c=m.Collection(slug=slug,name=name,in_nav=nav,hue=hue,sort_order=i,banner=f"collections/{slug}.jpg",
          description=f"Our {name.lower()} range: {CAT_NOTES[slug][0]}, chosen for {CAT_NOTES[slug][1]}")
        db.add(c); cols[slug]=c
    for slug,name in BRANDS: db.add(m.Brand(slug=slug,name=name,logo=f"brands/{slug}.svg",hue=120+len(slug)*3,description=f"{name} supplies small, tested lots to our pantry shelves."))
    db.flush()
    products=[]; idx=0; base=datetime.now(timezone.utc)-timedelta(days=180)
    for cat,items in CATALOG.items():
        catname=cols[cat].name; hue=cols[cat].hue
        for j,(title,price,o) in enumerate(items):
            idx+=1; vendor=o.get("b") or VENDORS[(idx+j)%len(VENDORS)] if cat in("spices","functional-food","pickle") else o.get("b","Harvest" if j%3 else VENDORS[idx%len(VENDORS)])
            size=(re.search(r"(\d+(?:\.\d+)?\s*(?:kg|g|ml|L|Pack|Jars))\s*$",title) or [None,""])[1] if re.search(r"(\d+(?:\.\d+)?\s*(?:kg|g|ml|L|Pack|Jars))\s*$",title) else ""
            cmp=o.get("cmp") or (round(price*1.12/5)*5 if idx%3==0 else None)
            sold_out = idx%23==0 or title.startswith("Churi Dry")
            p=m.Product(slug=slugify(title),title=title,category_slug=cat,vendor=vendor,brand=vendor,price=float(price),
              compare_at_price=float(cmp) if cmp else None,sku=f"HF-{cat[:3].upper()}-{idx:04d}",stock=0 if sold_out else rng.randint(8,140),
              tags=[cat]+(["combo"] if o.get("combo") else [])+(["new"] if o.get("new") else [])+(["best-seller"] if idx%7==0 else [])+(["lab-tested"] if idx%4==0 else []),
              flags=(["new"] if o.get("new") or idx%17==0 else [])+(["combo"] if o.get("combo") else [])+(["mega-deal"] if cmp and idx%3==0 else []),
              size_label=size,group_key=o.get("g"),is_new=bool(o.get("new") or idx%17==0),is_combo=bool(o.get("combo")),
              image=f"products/{slugify(title)}.jpg",images=[f"products/{slugify(title)}.jpg",f"products/{slugify(title)}-2.jpg",f"products/{slugify(title)}-3.jpg"],
              hue=hue+(j%5)*4,sales=rng.randint(5,900),featured=idx if idx%5 else rng.randint(1,60),
              short_description=f"{title} from {vendor} — part of our {CAT_NOTES[cat][0]} range, packed in small batches for {CAT_NOTES[cat][1]}.",
              description=(f"We source this {catname.lower()} staple from growers and makers we know by name, check every lot on arrival, and pack it in Dhaka in food-grade, sealed packaging. "
                f"No colours, no filler and no shortcuts we would not serve at our own table.\n\nStore in a cool, dry place away from direct sunlight. "
                f"Use a clean, dry spoon and close the pack tightly after opening."),
              benefits=["Small-batch packed in Dhaka","No added colour or filler","Sealed, food-grade packaging","Lot-checked before dispatch"],
              specs={"Brand":vendor,"Category":catname,"Net weight":size or "See pack","Origin":"Bangladesh","Storage":"Cool, dry place","Shelf life":"6-12 months (see pack)"},
              created_at=base+timedelta(days=idx))
            p.collections=[cols[cat]]+[cols[x] for x in o.get("x",[])]
            if cat=="khejurer-gur": p.collections.append(cols["dates-gur-molasses-jaggery"])
            db.add(p); products.append(p)
    db.flush()
    # reviews for many products
    for i,p in enumerate(products):
        if i%5==4: continue
        rs=[]
        for k in range(rng.randint(1,4)):
            t,b=REVIEW_TEXT[(i+k)%len(REVIEW_TEXT)]; rating=5 if (i+k)%4 else 4; rs.append(rating)
            db.add(m.Review(product_id=p.id,name=NAMES[(i+k*3)%len(NAMES)],rating=rating,title=t,body=b,verified=True,helpful_yes=rng.randint(0,18),created_at=base+timedelta(days=100+i%60+k)))
        p.reviews_count=len(rs); p.rating=round(sum(rs)/len(rs),1)
    db.add_all([m.Coupon(code="WELCOME10",kind="percent",value=10,description="10% off your first order"),
                m.Coupon(code="FREEDEL",kind="free_shipping",value=0,description="Free delivery")])
    db.add(m.Customer(email=config.ADMIN_EMAIL,name="Admin",role="admin",password_hash=hash_password(config.ADMIN_PASSWORD)))
    C=lambda kind,slug,title,body="",data=None,i=0: db.add(m.Content(kind=kind,slug=slug,title=title,body=body,data=data or {},sort_order=i))
    heroes=[("Winter gur, straight from the trees","Khejurer Gur","khejurer-gur"),("Honey we can trace to the hive","Natural Honey","honey"),("Spices ground in small batches","Spices","spices"),("Free shipping over ৳2,500","Shop all","all")]
    for i,(t,cta,slug) in enumerate(heroes): C("hero",f"hero-{i+1}",t,"From field to your table, packed honestly in Dhaka.",{"subtitle":"From field to your table, packed honestly in Dhaka.","cta":cta,"href":f"/collections/{slug}","image":f"hero/{i+1}.jpg","hue":130+i*18},i)
    stories=[("The winter tappers","khejurer-gur"),("Hives on the forest edge","honey"),("A spice room that smells like home","spices"),("Rice with its bran still on","whole-grain"),("Pickles the slow way","pickle")]
    for i,(t,slug) in enumerate(stories): C("story",slugify(t),t,f"How our {slug.replace('-',' ')} reaches Dhaka — who grows it, how we check it, and why we pack in small batches",{"collection":slug,"image":f"stories/{slug}.jpg","hue":100+i*20},i)
    certs=["BSTI (demo)","BFSA food safety (demo)","ISO 22000 (demo)","HACCP (demo)","Halal (demo)","Trade licence (demo)","Lab tested","No added colour","Farm sourced","Sealed packing","Small batch","Traceable lots","Fair pricing","Quality checked"]
    for i,t in enumerate(certs): C("certification",slugify(t),t,"Demo seal — replace with your real certification and number.",{"image":f"certifications/{slugify(t)}.svg","hue":140},i)
    for i,(t,slug) in enumerate([("Honey purity report","honey"),("Ghee fat profile","ghee-oil"),("Spice adulteration screen","spices"),("Mustard oil report","ghee-oil")]):
        C("lab_report",slugify(t),t,"Demo lab report card. Upload the real PDF and test date before launch.",{"collection":slug,"date":"2026-12-01","lab":"Demo accredited lab","pdf":"","result":"Passed (demo)"},i)
    blogs=[("How to tell good khejurer gur","Gur"),("Storing honey so it stays honey","Honey"),("Whole spices vs ground: a kitchen guide","Spices"),("What cold-pressed actually means","Oil")]
    for i,(t,tag) in enumerate(blogs):
        C("blog",slugify(t),t,"\n\n".join([f"{t} — an original demo article from the Harvest Food kitchen team.",
          "Start with your senses: smell, colour and texture tell you more than a label. Good pantry food should smell like the thing itself, not like perfume or storage.",
          "Buy in quantities you will finish, store away from heat and light, and keep a clean dry spoon for every jar. Small habits protect flavour better than any gadget.",
          "Replace this demo text with your real article, photos and product links before launch."]),
          {"tag":tag,"tags":[tag,"Kitchen"],"author":"Harvest Food Team","date":"2026-12-10","read_time":"4 min read","image":f"blog/{slugify(t)}.jpg","excerpt":f"A practical, original guide: {t.lower()}."},i)
    jobs=[("Store Manager — Flagship","Retail","Dhaka","Full-time"),("E-commerce Operations Executive","Operations","Dhaka","Full-time"),("Quality Assurance Officer","Quality","Dhaka","Full-time"),("Content & Social Executive","Marketing","Remote","Part-time")]
    for i,(t,d,l,ty) in enumerate(jobs):
        C("job",slugify(t),t,f"We are hiring a {t}. You will own your area end to end, work closely with a small team, and care about honest food and tidy operations.\n\nDemo listing — replace responsibilities, requirements and salary range with your real ones.",
          {"department":d,"location":l,"type":ty,"deadline":"2027-01-31","salary":"Negotiable (demo)"},i)
    pages={
 "about-us":("About Us","Harvest Food Service began with a simple frustration: the pantry food we grew up with was getting harder to find in the city. So we went back to the growers.\n\nToday we pack ghee, honey, gur, spices, pickles and grains in small batches in Dhaka, check every lot, and deliver to all 64 districts. Original demo copy — tell your real story here."),
 "corporate-deal":("Corporate Deal","Gift boxes and bulk pantry orders for teams, events and clients. Tell us the quantity and budget and we will build a box around honey, gur, nuts and tea.\n\nDemo page: add your real tiers, partners and team."),
 "career":("Career","Build an honest food company with us. See open roles below."),
 "contact":("Contact","Hotline and WhatsApp: +8801700000000 (demo). Email: hello@harvestfood.demo. Flagship: Mirpur, Dhaka, daily 10:00 AM – 9:00 PM."),
 "lab-test-report":("Lab Test Report","We test representative lots for purity and adulteration and publish the reports here. Demo cards below — upload real PDFs before launch."),
 "track-your-shipment":("Track Your Shipment","Enter your order number and the mobile number you ordered with."),
 "terms-conditions":("Terms & Conditions","Demo terms: prices in BDT, delivery inside Dhaka ৳70 and outside ৳130, free shipping at ৳2,500+, cash on delivery, bKash and online prepayment with a 5% prepaid discount. Have a lawyer review your real terms before launch."),
 "return-refund-policy":("Return & Refund Policy","Demo policy: tell us within 48 hours if something arrives damaged or wrong and we will replace it or refund you. Food safety issues are always on us. Replace with your real policy."),
 "privacy-policy":("Privacy Policy","Demo policy: we collect only what an order needs — name, mobile, address — and never sell it. Replace with your real policy."),
 "faq":("FAQ","Delivery 2-4 days nationwide. Free shipping over ৳2,500, a free mustard oil over ৳3,000, and oil plus chilli over ৳3,500. Prepaid orders get 5% off.")}
    for i,(slug,(t,b)) in enumerate(pages.items()): C("page",slug,t,b,{},i)
    seed_settings(db); db.commit()
    print(f"seeded products={len(products)} collections={len(cols)} brands={len(BRANDS)} reviews={db.query(m.Review).count()} content={db.query(m.Content).count()}")
    db.close()
if __name__=="__main__": main()
