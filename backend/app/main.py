"""Harvest Food Service API — FastAPI, prefix /api. Contract: ../../CONTRACT.md"""
import json, math, re, secrets
from collections import Counter
from datetime import datetime, timezone, timedelta
from fastapi import FastAPI, Depends, HTTPException, Request, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from . import config, models as m, providers
from .database import Base, engine, get_db, db_kind
from .data import DISTRICTS
from .security import create_token, decode_token, hash_code, verify_password
from .settings_service import all_settings, public_settings, online_configured, bkash_api_configured

app=FastAPI(title="Harvest Food Service API")
app.add_middleware(CORSMiddleware,allow_origins=config.CORS_ORIGINS+["*"] if config.DEBUG else config.CORS_ORIGINS,allow_methods=["*"],allow_headers=["*"])
Base.metadata.create_all(engine)
@app.exception_handler(IntegrityError)
def integrity_error(request,exc):
    return JSONResponse({"detail":"That slug, code, SKU, phone or email is already used by another record."},status_code=409)
def catname(db,slug):
    names=db.info.get("catnames")   # cached for this request only, so renames show at once
    if names is None: names=db.info["catnames"]=dict(db.execute(select(m.Collection.slug,m.Collection.name)).all())
    return names.get(slug,slug)
def P(db,p):
    return {"id":p.id,"slug":p.slug,"title":p.title,"category":{"slug":p.category_slug,"name":catname(db,p.category_slug)},
     "collections":[c.slug for c in p.collections],"vendor":p.vendor,"brand":p.brand or p.vendor,"price":p.price,
     "compare_at_price":p.compare_at_price,"save_amount":round(p.compare_at_price-p.price) if p.compare_at_price and p.compare_at_price>p.price else 0,
     "sku":p.sku,"stock":p.stock,"in_stock":p.stock>0,"tags":p.tags or [],"flags":p.flags or [],"rating":p.rating,
     "reviews_count":p.reviews_count,"size_label":p.size_label,"group_key":p.group_key,"is_new":p.is_new,"is_combo":p.is_combo,
     "image":p.image,"hue":p.hue}
def content_out(c): return {"id":c.id,"kind":c.kind,"slug":c.slug,"title":c.title,"body":c.body,**(c.data or {})}
def contents(db,kind): return [content_out(c) for c in db.scalars(select(m.Content).where(m.Content.kind==kind,m.Content.active==True).order_by(m.Content.sort_order))]
def products(db): return list(db.scalars(select(m.Product).where(m.Product.active==True)))
def review_out(r): return {"id":r.id,"name":r.name,"rating":r.rating,"title":r.title,"body":r.body,"verified":r.verified,"helpful_yes":r.helpful_yes,"helpful_no":r.helpful_no,"created_at":r.created_at.isoformat() if r.created_at else None,"date":r.created_at.date().isoformat() if r.created_at else None}

@app.get("/api/health")
def health(db:Session=Depends(get_db)): return {"ok":True,"db":db_kind(),"products":db.scalar(select(func.count()).select_from(m.Product))}
@app.get("/api/settings/public")
def settings_public(db:Session=Depends(get_db)): return public_settings(db)

SORTS={"featured":lambda p:p.featured,"best-selling":lambda p:-p.sales,"title-asc":lambda p:p.title.lower(),"title-desc":None,
 "price-asc":lambda p:p.price,"price-desc":lambda p:-p.price,"date-asc":lambda p:p.created_at,"date-desc":None}
def listing(db,items,collection,page,per_page,sort,vendor,price_min,price_max,availability,tag=None):
    facets_items=list(items)
    if vendor:
        vs={v.strip().lower() for v in vendor.split(",") if v.strip()}; items=[p for p in items if p.vendor.lower() in vs or (p.brand or "").lower() in vs]
    if price_min is not None: items=[p for p in items if p.price>=price_min]
    if price_max is not None: items=[p for p in items if p.price<=price_max]
    if availability in ("in_stock","in","1","true"): items=[p for p in items if p.stock>0]
    if availability in ("out_of_stock","out","0","false"): items=[p for p in items if p.stock<=0]
    if tag: items=[p for p in items if tag in (p.tags or [])]
    if sort=="title-desc": items.sort(key=lambda p:p.title.lower(),reverse=True)
    elif sort=="date-desc": items.sort(key=lambda p:p.created_at,reverse=True)
    elif sort=="relevance": pass  # search_items already ranked them
    else: items.sort(key=SORTS.get(sort,SORTS["featured"]))
    per_page=min(100,max(1,per_page)); total=len(items); pages=max(1,math.ceil(total/per_page)); page=max(1,page)
    vc=Counter(p.vendor for p in facets_items)
    return {"collection":collection,"products":[P(db,p) for p in items[(page-1)*per_page:page*per_page]],"total":total,
     "page":page,"pages":pages,"per_page":per_page,
     "facets":{"vendors":[{"name":k,"count":v} for k,v in sorted(vc.items())],
       "price":{"min":min((p.price for p in facets_items),default=0),"max":max((p.price for p in facets_items),default=0)},
       "availability":{"in_stock":sum(p.stock>0 for p in facets_items),"out_of_stock":sum(p.stock<=0 for p in facets_items)},
       "tags":sorted({t for p in facets_items for t in (p.tags or [])})}}

@app.get("/api/collections")
def collections(db:Session=Depends(get_db)):
    return [{"slug":c.slug,"name":c.name,"count":len([p for p in c.products if p.active]),"banner":c.banner,"description":c.description,"in_nav":c.in_nav,"hue":c.hue}
            for c in db.scalars(select(m.Collection).order_by(m.Collection.sort_order))]
@app.get("/api/collections/{slug}")
def collection(slug:str,page:int=1,per_page:int|None=None,sort:str="featured",vendor:str|None=None,price_min:float|None=None,price_max:float|None=None,availability:str|None=None,tag:str|None=None,db:Session=Depends(get_db)):
    if slug=="all":
        return listing(db,products(db),{"slug":"all","name":"All Products","count":len(products(db)),"banner":"","description":"Everything in the pantry.","in_nav":False},page,per_page or 12,sort,vendor,price_min,price_max,availability,tag)
    c=db.scalar(select(m.Collection).where(m.Collection.slug==slug))
    if not c:
        # brand collection e.g. /collections/harvest
        b=db.scalar(select(m.Brand).where(m.Brand.slug==slug))
        if not b: raise HTTPException(404,"Collection not found")
        items=[p for p in products(db) if p.vendor==b.name]
        return listing(db,items,{"slug":b.slug,"name":b.name,"count":len(items),"banner":"","description":b.description,"in_nav":False},page,per_page or 16,sort,vendor,price_min,price_max,availability,tag)
    items=[p for p in c.products if p.active]
    return listing(db,items,{"slug":c.slug,"name":c.name,"count":len(items),"banner":c.banner,"description":c.description,"in_nav":c.in_nav,"hue":c.hue},page,per_page or 16,sort,vendor,price_min,price_max,availability,tag)

def search_items(db,q):
    q=(q or "").lower().strip(); items=products(db)
    if not q: return items
    def score(p):
        t=p.title.lower(); return (0 if q in t else 1, 0 if t.startswith(q) else 1, p.featured)
    hits=[p for p in items if q in p.title.lower() or q in p.vendor.lower() or q in p.category_slug or any(q in t for t in (p.tags or [])) or all(w in p.title.lower() for w in q.split())]
    return sorted(hits,key=score)
@app.get("/api/search/suggest")
def suggest(q:str="",db:Session=Depends(get_db)):
    hits=search_items(db,q)[:10] if q else []
    return {"suggestions":list(dict.fromkeys([p.title for p in hits]+[p.vendor for p in hits]))[:10],"products":[P(db,p) for p in hits]}
@app.get("/api/search")
def search(q:str="",page:int=1,per_page:int=16,sort:str="relevance",vendor:str|None=None,price_min:float|None=None,price_max:float|None=None,availability:str|None=None,tag:str|None=None,db:Session=Depends(get_db)):
    items=search_items(db,q)
    out=listing(db,items,{"slug":"search","name":f"Results for {q}","count":len(items)},page,per_page,sort,vendor,price_min,price_max,availability,tag)
    out["q"]=q; return out

@app.get("/api/home")
def home(db:Session=Depends(get_db)):
    ps=products(db); pub=public_settings(db); cols=collections(db)
    by=lambda s:[p for p in ps if s in [c.slug for c in p.collections]]
    cats=[{**c,"products":[P(db,p) for p in by(c["slug"])[:8]]} for c in cols]
    tab_slugs=["ghee-oil","functional-food","honey","pickle","nuts-seeds","spices","whole-grain","butter-spread","dates-gur-molasses-jaggery"]
    revs=list(db.scalars(select(m.Review).where(m.Review.approved==True).order_by(m.Review.helpful_yes.desc()).limit(8)))
    allr=list(db.scalars(select(m.Review).where(m.Review.approved==True)))
    brand="Bagan"
    ends=(datetime.now(timezone.utc)+timedelta(days=3)).replace(hour=23,minute=59,second=59)
    return {"hero":contents(db,"hero"),"categories":cats,
     "mega_deals":[P(db,p) for p in sorted([p for p in ps if p.compare_at_price and p.stock>0],key=lambda p:-(p.compare_at_price-p.price))[:12]],
     "mega_deals_ends_at":ends.isoformat(),"tabbed":{s:[P(db,p) for p in by(s)[:8]] for s in tab_slugs},
     "spices":[P(db,p) for p in by("spices")[:12]],
     "brand_spotlight":{"brand":brand,"products":[P(db,p) for p in [x for x in ps if x.vendor==brand][:8]]},
     "new_arrivals":[P(db,p) for p in sorted([p for p in ps if p.is_new],key=lambda p:p.created_at,reverse=True)[:8]] or [P(db,p) for p in ps[-4:]],
     "daily_needs":[P(db,p) for p in sorted(ps,key=lambda p:-p.sales)[:8]],
     "brands":[{"slug":b.slug,"name":b.name,"logo":b.logo,"description":b.description,"hue":b.hue,"count":sum(p.vendor==b.name for p in ps)} for b in db.scalars(select(m.Brand))],
     "stories":contents(db,"story"),"certifications":contents(db,"certification"),
     "reviews":{"average":round(sum(r.rating for r in allr)/len(allr),1) if allr else 0,"total":len(allr),"items":[review_out(r) for r in revs]},
     "flagship":pub["flagship"],"popup":pub["popup"]}

@app.get("/api/products/{slug}")
def product_detail(slug:str,db:Session=Depends(get_db)):
    p=db.scalar(select(m.Product).where(m.Product.slug==slug,m.Product.active==True))
    if not p: raise HTTPException(404,"Product not found")
    ps=products(db); sibs=[x for x in ps if p.group_key and x.group_key==p.group_key]
    related=[x for x in ps if x.category_slug==p.category_slug and x.id!=p.id and x not in sibs][:8]
    revs=list(db.scalars(select(m.Review).where(m.Review.product_id==p.id,m.Review.approved==True).order_by(m.Review.created_at.desc())))
    dist={str(i):sum(r.rating==i for r in revs) for i in range(5,0,-1)}
    return {**P(db,p),"short_description":p.short_description,"description":p.description,"benefits":p.benefits or [],"specs":p.specs or {},
     "siblings":[{"slug":x.slug,"size_label":x.size_label,"price":x.price,"current":x.id==p.id,"title":x.title,"in_stock":x.stock>0} for x in sorted(sibs,key=lambda x:x.price)],
     "fbt":[P(db,x) for x in [y for y in ps if y.category_slug!=p.category_slug and y.stock>0][p.id%20:p.id%20+4]],
     "related":[P(db,x) for x in related],"images":p.images or [p.image],
     "reviews":{"average":round(sum(r.rating for r in revs)/len(revs),1) if revs else 0,"count":len(revs),"distribution":dist,
       "recommend_percent":round(100*sum(r.rating>=4 for r in revs)/len(revs)) if revs else 0,"items":[review_out(r) for r in revs]}}
@app.post("/api/products/{slug}/reviews",status_code=201)
def add_review(slug:str,data:dict=Body(...),db:Session=Depends(get_db)):
    p=db.scalar(select(m.Product).where(m.Product.slug==slug,m.Product.active==True))
    if not p: raise HTTPException(404,"Product not found")
    rating=whole(data.get("rating"),"rating"); body=str(data.get("body") or "").strip()
    if not 1<=rating<=5 or not body: raise HTTPException(422,"rating 1-5 and body required")
    phone=norm_phone(data["phone"]) if data.get("phone") else ""
    bought=bool(phone) and any(l.get("slug")==p.slug for o in db.scalars(select(m.Order).where(m.Order.mobile==phone,m.Order.status!="cancelled")) for l in o.items)
    r=m.Review(product_id=p.id,name=str(data.get("name") or "Guest").strip()[:160],rating=rating,title=str(data.get("title") or "")[:240],body=body,phone=phone,verified=bought,approved=False)  # held until an admin approves it
    db.add(r); db.commit(); return {**review_out(r),"approved":False,"pending":True}
def refresh_rating(db,pid):
    p=db.get(m.Product,pid)
    if not p: return
    revs=list(db.scalars(select(m.Review).where(m.Review.product_id==pid,m.Review.approved==True)))
    p.reviews_count=len(revs); p.rating=round(sum(x.rating for x in revs)/len(revs),1) if revs else 0
@app.post("/api/reviews/{rid}/helpful")
def helpful(rid:int,data:dict=Body(default={}),db:Session=Depends(get_db)):
    r=db.get(m.Review,rid)
    if not r: raise HTTPException(404,"Review not found")
    if data.get("vote")=="no": r.helpful_no+=1
    else: r.helpful_yes+=1
    db.commit(); return review_out(r)
@app.get("/api/districts")
def districts(): return [{"name":d,"zone":"inside_dhaka" if d=="Dhaka" else "outside_dhaka"} for d in DISTRICTS]

# ---- cart / orders ----
def whole(v,name):
    try: return int(v)
    except (TypeError,ValueError): raise HTTPException(422,f"{name} must be a whole number")
def quote(db,data,validate_stock=False):
    cfg=all_settings(db); lines=[]; subtotal=0.0; wanted={}
    for it in data.get("items") or []:  # merge repeated products so the stock check sees the real quantity
        if not isinstance(it,dict): raise HTTPException(422,"items must be a list of {slug, qty}")
        wanted[it.get("slug")]=wanted.get(it.get("slug"),0)+max(1,whole(it.get("qty",1),"qty"))
    for slug,qty in wanted.items():
        p=db.scalar(select(m.Product).where(m.Product.slug==slug,m.Product.active==True))
        if not p: raise HTTPException(404,f"This product is no longer available: {slug}")
        if validate_stock and p.stock<qty: raise HTTPException(409,f"Not enough stock for {p.title} ({p.stock} left)")
        subtotal+=p.price*qty
        lines.append({"slug":p.slug,"title":p.title,"qty":qty,"price":p.price,"compare_at_price":p.compare_at_price,"line_total":p.price*qty,"image":p.image,"hue":p.hue,"sku":p.sku,"is_gift":False,"in_stock":p.stock>0,"stock":p.stock})
    district=data.get("district") or "Dhaka"; zone="inside_dhaka" if district=="Dhaka" else "outside_dhaka"
    threshold=cfg.get("delivery.free_shipping_threshold",2500); tiers=cfg.get("gift_tiers",[])
    coupon=None; coupon_discount=0.0; free_by_coupon=False; coupon_message=None
    if data.get("coupon"):
        coupon=db.scalar(select(m.Coupon).where(func.upper(m.Coupon.code)==str(data["coupon"]).strip().upper(),m.Coupon.active==True))
        if not coupon: coupon_message="That is not a valid code."
        elif subtotal<coupon.min_subtotal: coupon_message=f"This code needs a subtotal of ৳{coupon.min_subtotal:,.0f} or more."; coupon=None
        else:
            if coupon.kind=="percent": coupon_discount=round(subtotal*coupon.value/100,2)
            elif coupon.kind=="fixed": coupon_discount=min(coupon.value,subtotal)
            elif coupon.kind=="free_shipping": free_by_coupon=True
    free_shipping=bool(lines) and (subtotal>=threshold or free_by_coupon)
    shipping=0 if not lines or free_shipping else cfg.get(f"delivery.{zone}",70 if zone=="inside_dhaka" else 130)
    gifts=[]
    for t in tiers: # cumulative: 3500 unlocks oil tier AND chilli tier => oil+chilli
        unlocked=subtotal>=t["threshold"]; gifts.append({"threshold":t["threshold"],"label":t["label"],"unlocked":unlocked,"product_slug":t.get("product_slug")})
        if unlocked and t.get("product_slug"):
            g=db.scalar(select(m.Product).where(m.Product.slug==t["product_slug"],m.Product.active==True,m.Product.stock>wanted.get(t["product_slug"],0)))
            if g and not any(l["slug"]==g.slug and l["is_gift"] for l in lines):
                lines.append({"slug":g.slug,"title":g.title+" (Free Gift)","qty":1,"price":0,"compare_at_price":g.price,"line_total":0,"image":g.image,"hue":g.hue,"sku":g.sku,"is_gift":True,"in_stock":g.stock>0})
    prepaid=round(subtotal*cfg.get("prepaid_discount_percent",5)/100,2) if data.get("payment_method") in ("bkash","online") else 0
    total=round(max(0,subtotal-coupon_discount-prepaid)+shipping,2)
    nxt=next((g for g in gifts if not g["unlocked"]),None)
    in_cart={l["slug"] for l in lines}
    suggested=[P(db,p) for p in sorted(products(db),key=lambda p:-p.sales) if p.slug not in in_cart and p.stock>0][:3]
    return {"lines":lines,"subtotal":round(subtotal,2),"shipping":shipping,"shipping_zone":zone,"free_shipping":free_shipping,
     "discount":round(coupon_discount+prepaid,2),"coupon_discount":coupon_discount,"prepaid_discount":prepaid,
     "prepaid_discount_percent":cfg.get("prepaid_discount_percent",5),"coupon":coupon.code if coupon else None,
     "coupon_valid":bool(coupon) if data.get("coupon") else None,"coupon_message":coupon_message,"total":total,"gifts":gifts,
     "gift_progress_percent":min(100,round(100*subtotal/max((t["threshold"] for t in tiers),default=1))) if tiers else 0,
     "next_gift":{**nxt,"amount_remaining":round(nxt["threshold"]-subtotal,2)} if nxt else None,"suggested":suggested}
@app.post("/api/cart/quote")
def cart_quote(data:dict=Body(...),db:Session=Depends(get_db)): return quote(db,data)

def norm_phone(raw):
    s=re.sub(r"[\s\-()]","",str(raw or ""))
    if s.startswith("+88"): s=s[3:]
    elif s.startswith("88") and len(s)==13: s=s[2:]
    if not re.fullmatch(r"01[3-9]\d{8}",s): raise HTTPException(422,"Enter a valid Bangladeshi mobile number (01XXXXXXXXX)")
    return "+88"+s
def order_out(o):
    return {"id":o.id,"order_number":o.order_number,"name":o.name,"mobile":o.mobile,"address":o.address,"district":o.district,"note":o.note,
     "lines":o.items,"items":o.items,"subtotal":o.subtotal,"shipping":o.shipping,"coupon_discount":o.coupon_discount,"prepaid_discount":o.prepaid_discount,
     "total":o.total,"coupon":o.coupon,"payment_method":o.payment_method,"payment_status":o.payment_status,"status":o.status,
     "bkash_trxid":o.bkash_trxid,"payment":o.payment,"created_at":o.created_at.isoformat() if o.created_at else None}
@app.post("/api/orders",status_code=201)
def create_order(data:dict=Body(...),request:Request=None,db:Session=Depends(get_db)):
    for f in ("name","mobile","address","district","items"):
        if not data.get(f): raise HTTPException(422,f"{f} is required")
    if data["district"] not in DISTRICTS: raise HTTPException(422,"Unknown district")
    phone=norm_phone(data["mobile"]); method=data.get("payment_method","cod")
    if method not in ("cod","bkash","online"): raise HTTPException(422,"payment_method must be cod|bkash|online")
    cfg=all_settings(db)
    if not cfg.get(f"payment_{method}.enabled",True) or (method=="online" and not online_configured(cfg)) or (method=="bkash" and cfg.get("payment_bkash.mode")=="api" and not bkash_api_configured(cfg)):
        raise HTTPException(422,"That payment method is not available right now. Please choose another.")
    trxid=str(data.get("bkash_trxid") or "").strip() if method=="bkash" else ""
    if method=="bkash" and cfg.get("payment_bkash.mode","manual")=="manual" and not trxid: raise HTTPException(422,"Enter the bKash TrxID after sending the payment.")
    q=quote(db,{**data,"payment_method":method},validate_stock=True)
    for l in q["lines"]:
        p=db.scalar(select(m.Product).where(m.Product.slug==l["slug"])); p.stock=max(0,p.stock-l["qty"]); p.sales+=l["qty"]
    cust=current(request,db,required=False) if request else None
    pay=providers.payment_instructions(cfg,method,q["total"],q["total"],100)
    o=m.Order(order_number="HF-"+datetime.now().strftime("%y%m%d")+"-"+secrets.token_hex(3).upper(),
      customer_id=cust.id if cust else None,name=data["name"],mobile=phone,address=data["address"],district=data["district"],
      note=data.get("note") or "",items=q["lines"],subtotal=q["subtotal"],shipping=q["shipping"],coupon_discount=q["coupon_discount"],
      prepaid_discount=q["prepaid_discount"],total=q["total"],coupon=q["coupon"] or "",payment_method=method,
      payment_status=pay["status"],status="confirmed",bkash_trxid=trxid,payment=pay)
    db.add(o); db.commit(); return order_out(o)
@app.get("/api/orders/track")
def track(order_number:str,phone:str,db:Session=Depends(get_db)):
    o=db.scalar(select(m.Order).where(m.Order.order_number==order_number.strip().upper()))
    if not o or norm_phone(phone)!=o.mobile: raise HTTPException(404,"Order not found for that number and phone")
    steps=["confirmed","packed","shipped","out_for_delivery","delivered"]
    if o.status=="cancelled": steps=["order_placed","cancelled"]
    elif o.status=="returned": steps.append("returned")
    else: steps.insert(0,"order_placed")
    i=steps.index(o.status) if o.status in steps else 0
    return {**order_out(o),"timeline":[{"status":s,"label":s.replace("_"," ").capitalize(),"done":j<=i,"current":j==i} for j,s in enumerate(steps)]}

# ---- auth / me ----
def current(request,db,required=True,admin=False):
    h=(request.headers.get("authorization") or "") if request else ""
    payload=decode_token(h[7:]) if h.lower().startswith("bearer ") else None
    user=db.get(m.Customer,int(payload["sub"])) if payload else None
    if required and not user: raise HTTPException(401,"Login required")
    if admin and (not user or user.role not in ("admin","viewer")): raise HTTPException(403,"Admin only")
    if required and user.role=="viewer" and request.method!="GET":
        raise HTTPException(403,"This is a read-only demo account: you can look at everything, but changes are disabled.")
    return user
def is_viewer(request,db):
    u=current(request,db,required=False); return bool(u and u.role=="viewer")
PRIVATE=("mobile","phone","email","address","bkash_trxid","ip")
def mask(v):
    if not isinstance(v,str) or not v: return v
    if "@" in v: n,_,d=v.partition("@"); return n[:1]+"•••@"+d
    return v[:3]+"•••"+v[-2:] if len(v)>6 else "•••"
def masked(o):
    """Hide customer contact details from the public read-only demo account."""
    if isinstance(o,list): return [masked(x) for x in o]
    if isinstance(o,dict): return {k:(mask(v) if k in PRIVATE else masked(v)) for k,v in o.items()}
    return o
def customer_out(c): return {"id":c.id,"name":c.name,"phone":c.phone,"email":c.email,"role":c.role}
@app.post("/api/auth/otp/request")
def otp_request(data:dict=Body(...),db:Session=Depends(get_db)):
    phone=norm_phone(data.get("phone")); cfg=all_settings(db)
    if not cfg.get("otp.enabled",True): raise HTTPException(503,"Mobile login is switched off right now.")
    live=db.scalar(select(func.count()).select_from(m.OtpCode).where(m.OtpCode.phone==phone,m.OtpCode.expires_at>datetime.now(timezone.utc)))
    if live>=5: raise HTTPException(429,"Too many codes requested. Please wait a few minutes and try again.")
    code="".join(secrets.choice("0123456789") for _ in range(int(cfg.get("otp.length",6))))
    db.add(m.OtpCode(phone=phone,code_hash=hash_code(code),expires_at=datetime.now(timezone.utc)+timedelta(minutes=int(cfg.get("otp.expiry_minutes",5))))); db.commit()
    try: providers.send_otp(cfg,phone,code)
    except providers.ProviderNotConfigured as e: raise HTTPException(503,str(e))
    out={"ok":True,"phone":phone,"expires_in_minutes":cfg.get("otp.expiry_minutes",5)}
    if config.DEBUG and cfg.get("otp.provider","demo")=="demo": out["demo_code"]=code
    return out
@app.post("/api/auth/otp/verify")
def otp_verify(data:dict=Body(...),db:Session=Depends(get_db)):
    phone=norm_phone(data.get("phone"))
    rec=db.scalar(select(m.OtpCode).where(m.OtpCode.phone==phone,m.OtpCode.used==False).order_by(m.OtpCode.id.desc()))
    if not rec or rec.expires_at.replace(tzinfo=timezone.utc)<datetime.now(timezone.utc): raise HTTPException(400,"Code expired — request a new one")
    rec.attempts+=1
    if rec.attempts>int(all_settings(db).get("otp.max_attempts",5)): db.commit(); raise HTTPException(429,"Too many attempts")
    if hash_code(str(data.get("code","")))!=rec.code_hash: db.commit(); raise HTTPException(400,"Wrong code")
    rec.used=True; c=db.scalar(select(m.Customer).where(m.Customer.phone==phone))
    if not c: c=m.Customer(phone=phone,name=data.get("name","")); db.add(c)
    elif data.get("name"): c.name=data["name"]
    db.commit(); return {"token":create_token(c),"customer":customer_out(c)}
@app.get("/api/me")
def me(request:Request,db:Session=Depends(get_db)): return customer_out(current(request,db))
@app.patch("/api/me")
def me_patch(request:Request,data:dict=Body(...),db:Session=Depends(get_db)):
    c=current(request,db)
    if "name" in data: c.name=str(data["name"] or "").strip()[:160]
    if "email" in data:
        email=str(data["email"] or "").strip().lower()
        if email and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",email): raise HTTPException(422,"Enter a valid email address")
        if email and db.scalar(select(m.Customer.id).where(func.lower(m.Customer.email)==email,m.Customer.id!=c.id)): raise HTTPException(409,"That email is already used by another account")
        c.email=email or None
    db.commit(); return customer_out(c)
@app.get("/api/me/orders")
def me_orders(request:Request,db:Session=Depends(get_db)):
    c=current(request,db)
    return [order_out(o) for o in db.scalars(select(m.Order).where((m.Order.customer_id==c.id)|(m.Order.mobile==c.phone)).order_by(m.Order.id.desc()))]
@app.get("/api/me/addresses")
def addresses(request:Request,db:Session=Depends(get_db)):
    c=current(request,db); return [{"id":a.id,"label":a.label,"name":a.name,"phone":a.phone,"address":a.address,"district":a.district} for a in db.scalars(select(m.Address).where(m.Address.customer_id==c.id))]
@app.post("/api/me/addresses",status_code=201)
def add_address(request:Request,data:dict=Body(...),db:Session=Depends(get_db)):
    c=current(request,db); addr=str(data.get("address") or "").strip(); district=data.get("district") or "Dhaka"
    if not addr: raise HTTPException(422,"address is required")
    if district not in DISTRICTS: raise HTTPException(422,"Unknown district")
    a=m.Address(customer_id=c.id,label=data.get("label") or "Home",name=data.get("name") or c.name,phone=norm_phone(data.get("phone") or c.phone),address=addr,district=district)
    db.add(a); db.commit(); return {"id":a.id,"label":a.label,"name":a.name,"phone":a.phone,"address":a.address,"district":a.district}
@app.delete("/api/me/addresses/{aid}")
def del_address(aid:int,request:Request,db:Session=Depends(get_db)):
    c=current(request,db); a=db.get(m.Address,aid)
    if not a or a.customer_id!=c.id: raise HTTPException(404,"Address not found")
    db.delete(a); db.commit(); return {"ok":True}
@app.get("/api/me/wishlist")
def wishlist(request:Request,db:Session=Depends(get_db)):
    c=current(request,db); out=[]
    for w in db.scalars(select(m.WishlistItem).where(m.WishlistItem.customer_id==c.id)):
        p=db.scalar(select(m.Product).where(m.Product.slug==w.product_slug,m.Product.active==True))
        if p: out.append(P(db,p))
    return out
@app.post("/api/me/wishlist",status_code=201)
def wishlist_add(request:Request,data:dict=Body(...),db:Session=Depends(get_db)):
    c=current(request,db); slug=data.get("slug") or data.get("product_slug")
    if not db.scalar(select(m.Product.id).where(m.Product.slug==slug)): raise HTTPException(404,"Product not found")
    if not db.scalar(select(m.WishlistItem).where(m.WishlistItem.customer_id==c.id,m.WishlistItem.product_slug==slug)):
        db.add(m.WishlistItem(customer_id=c.id,product_slug=slug)); db.commit()
    return {"ok":True,"slug":slug}
@app.delete("/api/me/wishlist/{slug}")
def wishlist_del(slug:str,request:Request,db:Session=Depends(get_db)):
    c=current(request,db)
    w=db.scalar(select(m.WishlistItem).where(m.WishlistItem.customer_id==c.id,m.WishlistItem.product_slug==slug))
    if w: db.delete(w); db.commit()
    return {"ok":True}

# ---- leads / content ----
def lead(db,kind,data):
    l=m.Lead(kind=kind,data=data); db.add(l); db.commit(); return {"ok":True,"id":l.id,"kind":kind}
@app.post("/api/notify",status_code=201)
def notify(data:dict=Body(...),db:Session=Depends(get_db)): return lead(db,"notify",data)
@app.post("/api/leads",status_code=201)
def leads(data:dict=Body(...),db:Session=Depends(get_db)): return {**lead(db,"popup",data),"coupon":all_settings(db).get("popup.coupon","WELCOME10")}
@app.post("/api/contact",status_code=201)
def contact(data:dict=Body(...),db:Session=Depends(get_db)): return lead(db,"contact",data)
@app.post("/api/corporate",status_code=201)
def corporate(data:dict=Body(...),db:Session=Depends(get_db)): return lead(db,"corporate",data)
@app.post("/api/newsletter",status_code=201)
def newsletter(data:dict=Body(...),db:Session=Depends(get_db)): return lead(db,"newsletter",data)
@app.get("/api/blog")
def blog(db:Session=Depends(get_db)): return contents(db,"blog")
@app.get("/api/blog/{slug}")
def blog_one(slug:str,db:Session=Depends(get_db)):
    c=db.scalar(select(m.Content).where(m.Content.kind=="blog",m.Content.slug==slug,m.Content.active==True))
    if not c: raise HTTPException(404,"Article not found")
    posts=contents(db,"blog"); i=[x["slug"] for x in posts].index(slug); others=posts[:i]+posts[i+1:]
    return {**content_out(c),"related":others[:3],"prev":posts[i-1] if i else None,"next":posts[i+1] if i+1<len(posts) else None,
            "products":[P(db,p) for p in products(db)[:3]]}
@app.get("/api/jobs")
def jobs(department:str|None=None,location:str|None=None,type:str|None=None,q:str|None=None,db:Session=Depends(get_db)):
    items=contents(db,"job")
    for k,v in (("department",department),("location",location),("type",type)):
        if v: items=[x for x in items if str(x.get(k,"")).lower()==v.lower()]
    if q: items=[x for x in items if q.lower() in x["title"].lower()]
    return items
@app.get("/api/jobs/{slug}")
def job_one(slug:str,db:Session=Depends(get_db)):
    c=db.scalar(select(m.Content).where(m.Content.kind=="job",m.Content.slug==slug,m.Content.active==True))
    if not c: raise HTTPException(404,"Job not found")
    return content_out(c)
@app.post("/api/jobs/{slug}/apply",status_code=201)
def job_apply(slug:str,data:dict=Body(...),db:Session=Depends(get_db)): return lead(db,"job_application",{**data,"job_slug":slug})
@app.get("/api/pages/{slug}")
def page(slug:str,db:Session=Depends(get_db)):
    c=db.scalar(select(m.Content).where(m.Content.kind=="page",m.Content.slug==slug,m.Content.active==True))
    if not c: raise HTTPException(404,"Page not found")
    return {"slug":c.slug,"title":c.title,"body":c.body,**(c.data or {})}
@app.get("/api/lab-reports")
def lab(db:Session=Depends(get_db)): return contents(db,"lab_report")
@app.get("/api/certifications")
def certs(db:Session=Depends(get_db)): return contents(db,"certification")

# ---- admin ----
@app.post("/api/admin/login")
def admin_login(data:dict=Body(...),db:Session=Depends(get_db)):
    email=str(data.get("email") or "").strip().lower()
    c=db.scalar(select(m.Customer).where(func.lower(m.Customer.email)==email))
    if not c or c.role not in ("admin","viewer") or not verify_password(str(data.get("password") or "").strip(),c.password_hash): raise HTTPException(401,"Invalid admin credentials")
    return {"token":create_token(c),"customer":customer_out(c)}
@app.get("/api/admin/stats")
def stats(request:Request,db:Session=Depends(get_db)):
    current(request,db,admin=True); orders=list(db.scalars(select(m.Order)))
    return {"products":db.scalar(select(func.count()).select_from(m.Product)),"orders":len(orders),
     "revenue":round(sum(o.total for o in orders if o.status not in ("cancelled","returned")),2),"customers":db.scalar(select(func.count()).select_from(m.Customer)),
     "reviews":db.scalar(select(func.count()).select_from(m.Review)),"leads":db.scalar(select(func.count()).select_from(m.Lead)),
     "low_stock":sum(1 for p in products(db) if p.stock<10),"out_of_stock":sum(1 for p in products(db) if p.stock<=0),
     "recent_orders":masked([order_out(o) for o in orders[-5:][::-1]]) if is_viewer(request,db) else [order_out(o) for o in orders[-5:][::-1]]}
SECTIONS={"products":(m.Product,None),"collections":(m.Collection,None),"brands":(m.Brand,None),"orders":(m.Order,None),
 "coupons":(m.Coupon,None),"reviews":(m.Review,None),"customers":(m.Customer,None),"pages":(m.Content,"page"),
 "blog":(m.Content,"blog"),"jobs":(m.Content,"job"),"hero":(m.Content,"hero"),"stories":(m.Content,"story"),
 "certifications":(m.Content,"certification"),"lab-reports":(m.Content,"lab_report"),
 "leads":(m.Lead,None),"corporate":(m.Lead,"corporate"),"tickets":(m.Lead,"contact"),"applications":(m.Lead,"job_application")}
def obj_title(db,pid):
    p=db.get(m.Product,pid); return p.title if p else "—"
def generic_out(db,obj):
    if isinstance(obj,m.Product): return {**P(db,obj),"short_description":obj.short_description,"description":obj.description,"benefits":obj.benefits,"specs":obj.specs,"sales":obj.sales,"active":obj.active,"category_slug":obj.category_slug}
    if isinstance(obj,m.Order): return order_out(obj)
    if isinstance(obj,m.Content): return {**content_out(obj),"data":obj.data,"active":obj.active,"sort_order":obj.sort_order}
    out={"product":obj_title(db,obj.product_id)} if isinstance(obj,m.Review) else {}
    for col in obj.__table__.columns:
        if col.name=="password_hash": continue
        v=getattr(obj,col.name); out[col.name]=v.isoformat() if isinstance(v,datetime) else v
    return out
ORDER_STATUSES=("pending","confirmed","packed","shipped","out_for_delivery","delivered","cancelled","returned")
def section_model(section):
    if section not in SECTIONS: raise HTTPException(404,"Unknown admin section")
    return SECTIONS[section]
@app.get("/api/admin/settings")
def admin_settings(request:Request,db:Session=Depends(get_db)):
    current(request,db,admin=True); items=[]
    for s in db.scalars(select(m.Setting).order_by(m.Setting.sort_order)):
        v=json.loads(s.value)
        if s.is_secret and v: v="***"
        items.append({"key":s.key,"value":v,"group":s.group,"is_secret":s.is_secret,"label":s.label,"type":s.type,"options":s.options,"help":s.help_text})
    return {"settings":items,"values":{i["key"]:i["value"] for i in items},
            "groups":sorted({i["group"] for i in items})}
@app.patch("/api/admin/settings")
def admin_settings_patch(request:Request,data:dict=Body(...),db:Session=Depends(get_db)):
    current(request,db,admin=True); values=data.get("values") or data.get("settings") or data
    if isinstance(values,list): values={i["key"]:i["value"] for i in values}
    changed=[]
    for k,v in values.items():
        if v=="***" or (isinstance(v,str) and v.startswith("••••")): continue  # masked = unchanged
        s=db.scalar(select(m.Setting).where(m.Setting.key==k))
        if s and s.type=="number": v=number(v,s.label)
        if s and k=="gift_tiers":
            if not isinstance(v,list) or not all(isinstance(t,dict) and t.get("label") for t in v): raise HTTPException(422,"Gift tiers must be a list of {threshold, label, product_slug}")
            v=sorted(({**t,"threshold":number(t.get("threshold"),"Gift tier threshold")} for t in v),key=lambda t:t["threshold"])
        if s: s.value=json.dumps(v); changed.append(k)
    db.commit(); return {"ok":True,"changed":changed}
@app.get("/api/admin/{section}")
def admin_list(section:str,request:Request,db:Session=Depends(get_db)):
    current(request,db,admin=True); model,kind=section_model(section); q=select(model)
    if kind: q=q.where(model.kind==kind)
    out=[generic_out(db,o) for o in db.scalars(q.order_by(model.id.desc() if section in("orders","leads") else model.id))]
    if is_viewer(request,db): out=[x for x in out if x.get("role")!="admin"] if section=="customers" else out; out=masked(out)
    return out
def number(v,name,integer=False):
    try: n=float(v)
    except (TypeError,ValueError): raise HTTPException(422,f"{name} must be a number")
    if not math.isfinite(n) or n<0: raise HTTPException(422,f"{name} must be zero or more")
    return int(n) if integer or n==int(n) else n
def slugify(t): return re.sub(r"[^\w]+","-",str(t or "").lower()).strip("-_")
READONLY={"id","password_hash","created_at","kind"}   # kind is re-allowed for coupons below
def apply_fields(db,obj,data,model):
    cols={c.name:c for c in model.__table__.columns}
    for k,v in data.items():
        col=cols.get(k)
        if col is None or (k in READONLY and not (k=="kind" and model is m.Coupon)): continue
        kind=col.type.python_type; label=k.replace("_"," ").capitalize()
        if v is None or (v=="" and kind is not str):
            if not col.nullable: 
                if kind is not str: raise HTTPException(422,f"{label} is required")
                v=""
            else: v=None
        elif kind in (int,float): v=number(v,label,kind is int)
        elif kind is bool and not isinstance(v,bool): raise HTTPException(422,f"{label} must be on or off")
        elif kind is str: v=str(v).strip()
        if v=="" and col.nullable: v=None   # keep unique email/phone empty as NULL
        setattr(obj,k,v)
    if model is m.Coupon:
        obj.code=(obj.code or "").upper()
        if obj.kind not in (None,"percent","fixed","free_shipping"): raise HTTPException(422,"Kind must be percent, fixed or free_shipping")
        if obj.kind in (None,"percent") and (obj.value or 0)>100: raise HTTPException(422,"A percent coupon can't be more than 100")
    if model is m.Review and not 1<=(obj.rating or 0)<=5: raise HTTPException(422,"Rating must be 1 to 5")
    for f in ("title","name","code"):   # what the record is called must not be blank
        if f in cols and model not in (m.Review,m.Customer) and not getattr(obj,f): raise HTTPException(422,f"{f.capitalize()} is required")
    if "slug" in cols and not obj.slug:
        obj.slug=slugify(getattr(obj,"title",None) or getattr(obj,"name",None)) or "item-"+secrets.token_hex(3)
    if isinstance(obj,m.Product):
        if not obj.sku: obj.sku="HF-"+secrets.token_hex(4).upper()
        if data.get("collections") is not None:
            obj.collections=[c for c in db.scalars(select(m.Collection)) if c.slug in data["collections"]]
    if isinstance(obj,m.Content):
        extra={k:v for k,v in data.items() if k not in cols and k!="data"}
        if extra or data.get("data"): obj.data={**{k:v for k,v in {**(obj.data or {}),**(data.get("data") or {})}.items() if k not in cols},**extra}
        if db.scalar(select(m.Content.id).where(m.Content.kind==obj.kind,m.Content.slug==obj.slug,m.Content.id!=(obj.id or 0))): raise HTTPException(409,"That slug is already used")
def set_category(db,p,old=None):
    """A product must sit in its category's collection or the shop never lists it there."""
    keep=[c for c in p.collections if c.slug!=old]; have={c.slug for c in keep}
    c=db.scalar(select(m.Collection).where(m.Collection.slug==p.category_slug))
    if not c: raise HTTPException(422,"Category slug must match an existing collection")
    p.collections=keep if c.slug in have else keep+[c]
def move_stock(db,o,sign):
    for l in o.items or []:
        p=db.scalar(select(m.Product).where(m.Product.slug==l.get("slug")))
        if p: p.stock=max(0,p.stock+sign*l["qty"]); p.sales=max(0,p.sales-sign*l["qty"])
def own_kind(obj,kind):
    if not obj or (kind and obj.kind!=kind): raise HTTPException(404,"Not found")
@app.post("/api/admin/{section}",status_code=201)
def admin_create(section:str,request:Request,data:dict=Body(...),db:Session=Depends(get_db)):
    current(request,db,admin=True); model,kind=section_model(section)
    if model in (m.Order,m.Customer,m.Lead): raise HTTPException(405,"These records are created by customers")
    obj=model()
    if kind: obj.kind=kind
    with db.no_autoflush:
        if model is m.Product: obj.category_slug="spices"; obj.vendor="Harvest"; obj.price=0
        if model is m.Review:
            p=db.scalar(select(m.Product).where(m.Product.slug==str(data.get("product_slug") or "").strip()))
            if not p: raise HTTPException(422,"Product slug must match an existing product")
            obj.product_id=p.id
        apply_fields(db,obj,data,model)
        if model is m.Product: set_category(db,obj)
    db.add(obj); db.flush()
    if model is m.Review: refresh_rating(db,obj.product_id)
    db.commit(); return generic_out(db,obj)
@app.patch("/api/admin/{section}/{oid}")
def admin_patch(section:str,oid:int,request:Request,data:dict=Body(...),db:Session=Depends(get_db)):
    current(request,db,admin=True); model,kind=section_model(section); obj=db.get(model,oid); own_kind(obj,kind)
    if model is m.Order and "status" in data and data["status"] not in ORDER_STATUSES: raise HTTPException(422,"status must be one of "+", ".join(ORDER_STATUSES))
    if model is m.Order: data={k:v for k,v in data.items() if k not in ("order_number","items","customer_id")}
    if model is m.Customer: data={k:v for k,v in data.items() if k!="role"}
    was=obj.status if model is m.Order else None; cat=obj.category_slug if model is m.Product else None; pid=obj.product_id if model is m.Review else None
    with db.no_autoflush:
        apply_fields(db,obj,data,model)
        if model is m.Product and obj.category_slug!=cat: set_category(db,obj,cat)
        if model is m.Order and was!=obj.status:
            if obj.status=="cancelled": move_stock(db,obj,1)
            elif was=="cancelled": move_stock(db,obj,-1)
    if model is m.Review:
        db.flush(); refresh_rating(db,obj.product_id)
        if pid!=obj.product_id: refresh_rating(db,pid)
    db.commit(); return generic_out(db,obj)
@app.delete("/api/admin/{section}/{oid}")
def admin_delete(section:str,oid:int,request:Request,db:Session=Depends(get_db)):
    me=current(request,db,admin=True); model,kind=section_model(section); obj=db.get(model,oid); own_kind(obj,kind)
    pid=obj.product_id if model is m.Review else None
    if model is m.Customer:
        if obj.id==me.id: raise HTTPException(409,"You can't delete the account you are logged in with")
        for o in db.scalars(select(m.Order).where(m.Order.customer_id==oid)): o.customer_id=None   # keep the sales record
        for t in (m.Address,m.WishlistItem):
            for x in db.scalars(select(t).where(t.customer_id==oid)): db.delete(x)
        db.flush()
    if model is m.Collection and db.scalar(select(m.Product.id).where(m.Product.category_slug==obj.slug)):
        raise HTTPException(409,"Products still use this as their category. Move them to another category first.")
    db.delete(obj); db.flush()
    if pid: refresh_rating(db,pid)
    db.commit(); return {"ok":True}
@app.get("/")
def root(): return {"service":"Harvest Food Service API","docs":"/docs","health":"/api/health"}
