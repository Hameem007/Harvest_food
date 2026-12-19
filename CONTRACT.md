# Harvest Food — API Contract (backend :8001, prefix /api)

Brand: **Harvest Food Service** (neutral demo). Colours: deep green #0B4A30, darker #063B28, cream #FFF9EE, yellow #FFC61A, orange #F97316, CTA green #149A4A, red #D92D20, chat purple #6D28D9.
Money: numbers (BDT). Product shape everywhere:
`{id,slug,title,category:{slug,name},collections:[slug],vendor,brand,price,compare_at_price|null,save_amount,sku,stock,in_stock,tags:[],flags:[],rating,reviews_count,size_label,group_key|null,is_new,is_combo,image,hue}`
Detail adds: `short_description,description,benefits:[],specs:{},siblings:[{slug,size_label,price,current}],fbt:[product],related:[product],reviews:{average,count,distribution,recommend_percent,items:[]},images:[]`

## Endpoints
- GET /api/health -> {ok,db,products}
- GET /api/settings/public -> safe allow-list: store, announcement[], delivery{inside_dhaka,outside_dhaka,free_shipping_threshold}, gift_tiers[], payments{cod,bkash:{enabled,mode,merchant_number},online:{enabled}}, prepaid_discount_percent, popup, chat, flagship
- GET /api/home -> {hero:[],categories:[{slug,name,count,products:[p]}],mega_deals:[p],mega_deals_ends_at,tabbed:{slug:[p]},spices:[p],brand_spotlight:{brand,products},new_arrivals:[p],daily_needs:[p],brands:[],stories:[],certifications:[],reviews:{average,total,items:[]},flagship,popup}
- GET /api/collections -> [{slug,name,count,banner,description,in_nav}]
- GET /api/collections/{slug}?page&per_page&sort&vendor&price_min&price_max&availability&tag -> {collection,products,total,page,pages,per_page,facets:{vendors:[{name,count}],price:{min,max},availability,tags:[]}}  slug=all => all products 12/page default; collection 16/page default. sort: featured|best-selling|title-asc|title-desc|price-asc|price-desc|date-asc|date-desc. Vendor filter MUST work (comma list).
- GET /api/search/suggest?q= -> {suggestions:[str],products:[p]} (max 10)
- GET /api/search?q=&page&sort&vendor&price_min&price_max&availability -> same list shape, sort may include relevance
- GET /api/products/{slug} -> detail (404 json)
- POST /api/products/{slug}/reviews {name,rating,title,body,phone?} -> 201
- POST /api/reviews/{id}/helpful {vote:"yes"|"no"}
- GET /api/districts -> 64 [{name,zone:"inside_dhaka"|"outside_dhaka"}]
- POST /api/cart/quote {items:[{slug,qty}],district?,coupon?,payment_method?} -> {lines,subtotal,shipping,shipping_zone,free_shipping,discount,coupon_discount,prepaid_discount,total,gifts:[{threshold,label,unlocked,product_slug|null}],gift_progress_percent,next_gift,suggested:[p]} Rules: inside 70 outside 130, free >=2500, gifts 2500 free shipping/3000 free mustard oil/3500 oil+chilli (gift lines price 0 auto), prepaid 5% off subtotal when payment_method=bkash|online (settings %), coupon WELCOME10 etc.
- POST /api/orders {name,mobile,address,district,note?,items,payment_method:"cod"|"bkash"|"online",bkash_trxid?,coupon?} -> 201 {order_number,total,subtotal,shipping,prepaid_discount,coupon_discount,status,payment_status,lines} Guest. Validate BD mobile, stock.
- GET /api/orders/track?order_number=&phone= -> order + timeline
- POST /api/auth/otp/request {phone} -> {ok, demo_code? only DEBUG}
- POST /api/auth/otp/verify {phone,code,name?} -> {token,customer}
- GET /api/me, PATCH /api/me, GET /api/me/orders, GET/POST/DELETE /api/me/addresses, GET/POST/DELETE /api/me/wishlist (Bearer JWT). Wishlist also guest in frontend localStorage.
- POST /api/notify {phone/email,slug}; POST /api/leads (popup); POST /api/contact; POST /api/corporate; POST /api/newsletter
- GET /api/blog, GET /api/blog/{slug}; GET /api/jobs?department&location&type&q, GET /api/jobs/{slug}, POST /api/jobs/{slug}/apply
- GET /api/pages/{slug} -> {slug,title,body} original content; GET /api/lab-reports; GET /api/certifications
- Admin: POST /api/admin/login {email,password} -> {token}; Bearer admin: GET /api/admin/stats; CRUD-ish GET/POST/PATCH/DELETE /api/admin/{products|collections|brands|orders|coupons|reviews|customers|pages|blog|jobs|leads|corporate|tickets?} at least list+create+update+delete where sensible, PATCH order status; GET/PATCH /api/admin/settings (secrets masked "***", patch ignores masked)
Demo admin: admin@harvestfood.demo / Admin1234! (documented demo only)

Frontend routes: / /collections /collections/[slug] /products/[slug] /search /pages/[slug] (+about-us,corporate-deal,career,contact,lab-test-report,track-your-shipment,terms-conditions,return-refund-policy) /blogs/news /blogs/news/[slug] /account (+orders,addresses,wishlist,profile) /admin (+settings,sections) /order-confirmation/[n] /style-guide 404. Checkout is a MODAL, no checkout page (route may redirect/open modal).
Frontend must build without backend (fetch try/catch) and render real data when backend up. NEXT_PUBLIC_API_URL=http://localhost:8001/api
