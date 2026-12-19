"""Settings defaults + masking + explicit public allow-list. Secrets never public.
Owner configures OTP/SMS, bKash, SSLCommerz/Stripe, SMTP, Google etc in Admin > Settings."""
import json
from sqlalchemy import select
from .models import Setting
S=lambda k,v,g,label,t="string",secret=False,options=None,help=None:(k,v,g,secret,label,t,options,help)
GIFT_TIERS=[{"threshold":2500,"label":"FREE Shipping","product_slug":None},{"threshold":3001,"label":"FREE Mustard Oil","product_slug":"cold-pressed-mustard-oil-250ml"},{"threshold":3500,"label":"FREE Mustard Oil & Chilli","product_slug":"red-chilli-powder-100g"}]
DEFAULTS=[
 S("store.name","Harvest Food Service","store","Store name"),S("store.tagline","From field to your table","store","Tagline"),
 S("store.phone","+8801700000000","store","Hotline"),S("store.whatsapp","+8801700000000","store","WhatsApp"),
 S("store.email","hello@harvestfood.demo","store","Email"),S("store.address","Mirpur, Dhaka, Bangladesh","store","Address"),
 S("store.currency","BDT","store","Currency"),S("store.currency_symbol","৳","store","Currency symbol"),
 S("store.logo_path","logo.svg","store","Logo path"),S("store.trade_licence","","store","Trade licence"),
 S("announcement.messages",["5% off when you prepay with bKash or online","Fast delivery across all 64 districts","Order on WhatsApp or call our hotline"],"announcement","Announcement messages","json"),
 S("delivery.inside_dhaka",70,"delivery","Inside Dhaka shipping (BDT)","number"),
 S("delivery.outside_dhaka",130,"delivery","Outside Dhaka shipping (BDT)","number"),
 S("delivery.free_shipping_threshold",2500,"delivery","Free shipping at/above (BDT)","number"),
 S("delivery.estimated_days","2-4","delivery","Estimated days"),
 S("gift_tiers",GIFT_TIERS,"gifts","Gift tiers (threshold/label/product_slug; 3500 adds oil+chilli)","json"),
 S("popup.enabled",True,"popup","Lead popup enabled","boolean"),S("popup.title","Get 10% off your first order","popup","Popup title"),
 S("popup.body","Join our list and we will send a welcome code.","popup","Popup body","text"),S("popup.coupon","WELCOME10","popup","Popup coupon"),
 S("popup.delay_seconds",8,"popup","Delay seconds","number"),
 S("prepaid_discount_percent",5,"payments","Prepaid (bKash/online) discount %","number"),
 # OTP / SMS
 S("otp.enabled",True,"otp","OTP login enabled","boolean"),
 S("otp.provider","demo","otp","OTP provider","select",options=["demo","local_bd_sms","custom","twilio"],help="demo: code in API response in DEBUG only, nothing sent. twilio is a stub."),
 S("otp.api_key","","otp","API key / account SID","password",secret=True),S("otp.api_secret","","otp","API secret","password",secret=True),
 S("otp.sender_id","HarvestFood","otp","Sender ID"),S("otp.base_url","","otp","Provider base URL"),
 S("otp.length",6,"otp","Code length","number"),S("otp.expiry_minutes",5,"otp","Expiry minutes","number"),S("otp.max_attempts",5,"otp","Max attempts","number"),
 S("otp.template","Your Harvest Food code is {code}. It expires in {minutes} minutes.","otp","SMS template","text"),
 S("sms.enabled",False,"sms","Order SMS enabled","boolean"),S("sms.provider","demo","sms","SMS provider","select",options=["demo","local_bd_sms","custom","twilio"]),
 S("sms.api_key","","sms","API key","password",secret=True),S("sms.api_secret","","sms","API secret","password",secret=True),
 S("sms.sender_id","HarvestFood","sms","Sender ID"),S("sms.base_url","","sms","Base URL"),
 S("sms.order_template","Harvest Food: order {order_number} received, total {total} BDT.","sms","Order template","text"),
 # COD
 S("payment_cod.enabled",True,"payment_cod","Cash on delivery","boolean"),
 S("payment_cod.instructions","Pay in cash when your order arrives.","payment_cod","Instructions","text"),
 # bKash manual + API/redirect
 S("payment_bkash.enabled",True,"payment_bkash","bKash enabled","boolean"),
 S("payment_bkash.mode","manual","payment_bkash","Mode","select",options=["manual","api"],help="manual=TrxID; api=bKash tokenized checkout redirect (adapter stub)."),
 S("payment_bkash.merchant_number","01700000000","payment_bkash","Merchant number (demo placeholder)"),
 S("payment_bkash.account_type","merchant","payment_bkash","Account type","select",options=["merchant","personal"]),
 S("payment_bkash.app_key","","payment_bkash","App key","password",secret=True),S("payment_bkash.app_secret","","payment_bkash","App secret","password",secret=True),
 S("payment_bkash.username","","payment_bkash","Username"),S("payment_bkash.password","","payment_bkash","Password","password",secret=True),
 S("payment_bkash.sandbox",True,"payment_bkash","Sandbox","boolean"),
 S("payment_bkash.base_url","https://tokenized.sandbox.bka.sh/v1.2.0-beta","payment_bkash","API base URL"),
 S("payment_bkash.callback_url","http://localhost:8001/api/payments/bkash/callback","payment_bkash","Redirect/callback URL"),
 S("payment_bkash.instructions","Send the total to our bKash number, then enter the TrxID.","payment_bkash","Instructions","text"),
 # online
 S("payment_online.enabled",True,"payment_online","Online payment","boolean"),
 S("payment_online.provider","sslcommerz","payment_online","Provider","select",options=["sslcommerz","stripe","custom"]),
 S("payment_online.store_id","","payment_online","Store ID / publishable key"),
 S("payment_online.store_password","","payment_online","Store password / secret key","password",secret=True),
 S("payment_online.sandbox",True,"payment_online","Sandbox","boolean"),S("payment_online.base_url","https://sandbox.sslcommerz.com","payment_online","Gateway base URL"),
 S("payment_online.success_url","http://localhost:3001/order-confirmation","payment_online","Success URL"),
 S("payment_online.fail_url","http://localhost:3001/","payment_online","Fail URL"),S("payment_online.cancel_url","http://localhost:3001/","payment_online","Cancel URL"),
 S("payment_online.ipn_url","http://localhost:8001/api/payments/online/ipn","payment_online","IPN/webhook URL"),
 # SMTP
 S("email.enabled",False,"email","Email enabled","boolean"),S("email.smtp_host","","email","SMTP host"),S("email.smtp_port",587,"email","SMTP port","number"),
 S("email.smtp_username","","email","SMTP username"),S("email.smtp_password","","email","SMTP password","password",secret=True),
 S("email.use_tls",True,"email","STARTTLS","boolean"),S("email.from_name","Harvest Food Service","email","From name"),S("email.from_address","hello@harvestfood.demo","email","From address"),
 # Google optional
 S("auth.google_enabled",False,"auth","Google sign-in","boolean"),S("auth.google_client_id","","auth","Google client ID"),
 S("auth.google_client_secret","","auth","Google client secret","password",secret=True),S("auth.google_redirect_url","http://localhost:3001/account","auth","Google redirect URL"),
 # chat / analytics
 S("chat.enabled",True,"chat","Chat enabled","boolean"),S("chat.provider","whatsapp","chat","Provider","select",options=["whatsapp","messenger","crisp","tawk","custom"]),
 S("chat.whatsapp_number","+8801700000000","chat","WhatsApp"),S("chat.widget_id","","chat","Widget ID"),S("chat.greeting","Assalamu alaikum, how can we help?","chat","Greeting"),
 S("analytics.ga4_measurement_id","","analytics","GA4 ID"),S("analytics.gtm_id","","analytics","GTM ID"),
 S("analytics.meta_pixel_id","","analytics","Meta pixel ID"),S("analytics.meta_capi_token","","analytics","Meta CAPI token","password",secret=True),
 S("flagship.name","Harvest Food Flagship Store","flagship","Flagship name"),S("flagship.address","Mirpur, Dhaka (demo address)","flagship","Address"),
 S("flagship.hours","Daily 10:00 AM – 9:00 PM","flagship","Hours"),S("flagship.phone","+8801700000000","flagship","Phone"),
 S("flagship.note","Cash and cards accepted in store.","flagship","Note"),
]
def seed_settings(db):
    ex={s.key for s in db.scalars(select(Setting))}; n=0
    for i,(k,v,g,sec,label,t,opts,h) in enumerate(DEFAULTS):
        if k in ex: continue
        db.add(Setting(key=k,value=json.dumps(v),group=g,is_secret=sec,label=label,type=t,options=opts,help_text=h,sort_order=i)); n+=1
    db.flush(); return n
def all_settings(db):
    out={}
    for s in db.scalars(select(Setting)):
        try: out[s.key]=json.loads(s.value)
        except Exception: out[s.key]=s.value
    return out
def get(db,key,default=None): return all_settings(db).get(key,default)
def online_configured(c): return bool(c.get("payment_online.store_id") and c.get("payment_online.store_password"))
def bkash_api_configured(c): return bool(c.get("payment_bkash.app_key") and c.get("payment_bkash.app_secret"))
def public_settings(db):
    c=all_settings(db); pick=lambda pre,*ks:{k:c.get(f"{pre}.{k}") for k in ks}
    return {"store":pick("store","name","tagline","phone","whatsapp","email","address","currency","currency_symbol","logo_path"),
     "announcement":c.get("announcement.messages",[]),
     "delivery":{"inside_dhaka":c.get("delivery.inside_dhaka",70),"outside_dhaka":c.get("delivery.outside_dhaka",130),"free_shipping_threshold":c.get("delivery.free_shipping_threshold",2500),"estimated_days":c.get("delivery.estimated_days")},
     "gift_tiers":c.get("gift_tiers",GIFT_TIERS),
     "payments":{"cod":{"enabled":bool(c.get("payment_cod.enabled",True)),"instructions":c.get("payment_cod.instructions")},
       "bkash":{"enabled":bool(c.get("payment_bkash.enabled",True)),"mode":c.get("payment_bkash.mode","manual"),"merchant_number":c.get("payment_bkash.merchant_number"),"account_type":c.get("payment_bkash.account_type"),"configured":c.get("payment_bkash.mode")!="api" or bkash_api_configured(c),"instructions":c.get("payment_bkash.instructions")},
       "online":{"enabled":bool(c.get("payment_online.enabled",True)),"provider":c.get("payment_online.provider"),"sandbox":bool(c.get("payment_online.sandbox",True)),"configured":online_configured(c)}},
     "prepaid_discount_percent":c.get("prepaid_discount_percent",5),
     "popup":pick("popup","enabled","title","body","coupon","delay_seconds"),
     "chat":pick("chat","enabled","provider","whatsapp_number","widget_id","greeting"),
     "flagship":pick("flagship","name","address","hours","phone","note"),
     "auth":{"otp_enabled":bool(c.get("otp.enabled",True)),"otp_length":c.get("otp.length",6),"google_enabled":bool(c.get("auth.google_enabled")) and bool(c.get("auth.google_client_id"))},
     "analytics":pick("analytics","ga4_measurement_id","gtm_id","meta_pixel_id")}
