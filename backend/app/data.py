DISTRICTS="Bagerhat,Bandarban,Barguna,Barishal,Bhola,Bogura,Brahmanbaria,Chandpur,Chapainawabganj,Chattogram,Chuadanga,Cox's Bazar,Cumilla,Dhaka,Dinajpur,Faridpur,Feni,Gaibandha,Gazipur,Gopalganj,Habiganj,Jamalpur,Jashore,Jhalokathi,Jhenaidah,Joypurhat,Khagrachhari,Khulna,Kishoreganj,Kurigram,Kushtia,Lakshmipur,Lalmonirhat,Madaripur,Magura,Manikganj,Meherpur,Moulvibazar,Munshiganj,Mymensingh,Naogaon,Narail,Narayanganj,Narsingdi,Natore,Netrokona,Nilphamari,Noakhali,Pabna,Panchagarh,Patuakhali,Pirojpur,Rajbari,Rajshahi,Rangamati,Rangpur,Satkhira,Shariatpur,Sherpur,Sirajganj,Sunamganj,Sylhet,Tangail,Thakurgaon".split(",")
assert len(DISTRICTS)==64, len(DISTRICTS)
COLLECTIONS=[ # slug,name,in_nav,hue
 ("ghee-oil","Ghee & Oil",True,42),("khejurer-gur","Khejurer Gur",True,28),
 ("dates-gur-molasses-jaggery","Dates & Gur",True,24),("spices","Spices",True,12),
 ("butter-spread","Butter & Spread",True,48),("functional-food","Functional Food",True,140),
 ("pickle","Pickles",True,90),("nuts-seeds","Nuts & Seeds",True,32),("honey","Natural Honey",True,40),
 ("whole-grain","Whole Grain",True,36),("dry-fish","Dry Fish",True,200),("beverage","Beverage",False,160)]
BRANDS=[("harvest","Harvest"),("grameen-gold","Grameen Gold"),("nodi","Nodi"),("ceylon-hills","Ceylon Hills"),("bagan","Bagan")]
# Each entry: title, price, vendor-index(optional via rotation), opts dict optional
# Titles carry weight, sizes are separate products (sibling groups via opts g=group)
CATALOG={
"ghee-oil":[("Granular Gawa Ghee 250g",420,{"g":"gawa-ghee"}),("Granular Gawa Ghee 500g",790,{"g":"gawa-ghee","cmp":880}),("Granular Gawa Ghee 1kg",1480,{"g":"gawa-ghee","cmp":1650}),("Buffalo Ghee 500g",850,{}),("Cold Pressed Mustard Oil 250ml",180,{"g":"mustard-oil"}),("Cold Pressed Mustard Oil 500ml",320,{"g":"mustard-oil","cmp":360}),("Cold Pressed Mustard Oil 1L",590,{"g":"mustard-oil"}),("Cold Pressed Mustard Oil 5L",2650,{"g":"mustard-oil"}),("Virgin Coconut Oil 400ml",480,{}),("Black Cumin Oil 100ml",390,{"x":["functional-food"]}),("Sesame Oil 250ml",340,{}),("Ghee and Mustard Oil Combo",1290,{"combo":1,"cmp":1450})],
"khejurer-gur":[("Khejurer Patali Gur 500g",340,{"g":"patali"}),("Khejurer Patali Gur 1kg",620,{"g":"patali","cmp":700}),("Khejurer Dana Gur 500g",360,{}),("Khejurer Jhol Gur 700g",450,{}),("Premium Nolen Gur 500g",520,{"new":1}),("Khejurer Gur Combo Pack",980,{"combo":1,"cmp":1100})],
"dates-gur-molasses-jaggery":[("Ajwa Dates 500g",950,{"g":"ajwa"}),("Ajwa Dates 1kg",1790,{"g":"ajwa","cmp":1950}),("Sukkari Dates 1kg",1150,{}),("Medjool Dates 500g",1250,{}),("Mabroom Dates 500g",880,{}),("Sugarcane Molasses 700g",280,{}),("Akher Gur 1kg",320,{}),("Tal Gur 500g",390,{}),("Dates and Gur Gift Combo",1490,{"combo":1})],
"spices":[(n,p,o) for n,p,o in [
 ("Turmeric Powder 200g",140,{}),("Turmeric Powder 500g",300,{"g":"turmeric"}),("Red Chilli Powder 100g",95,{"g":"chilli"}),("Red Chilli Powder 200g",170,{"g":"chilli"}),("Red Chilli Powder 500g",380,{"g":"chilli","cmp":430}),
 ("Coriander Powder 200g",130,{}),("Cumin Powder 200g",240,{}),("Whole Cumin 200g",230,{}),("Garam Masala 100g",210,{}),("Biryani Masala 100g",230,{}),
 ("Beef Masala 100g",180,{}),("Chicken Masala 100g",170,{}),("Fish Masala 100g",160,{}),("Roast Masala 80g",190,{}),("Chaat Masala 100g",150,{}),
 ("Black Pepper 100g",260,{}),("White Pepper 50g",220,{}),("Green Cardamom 50g",480,{}),("Black Cardamom 100g",350,{}),("Cinnamon Sticks 100g",180,{"b":"Ceylon Hills"}),
 ("Ceylon Cinnamon 100g",420,{"b":"Ceylon Hills"}),("Cloves 50g",240,{}),("Bay Leaves 50g",60,{}),("Mustard Seeds 200g",90,{}),("Black Cumin Seeds 100g",190,{"x":["functional-food"]}),
 ("Fenugreek Seeds 200g",110,{}),("Fennel Seeds 200g",160,{}),("Panch Phoron 200g",140,{}),("Dried Red Chilli 100g",120,{}),("Naga Chilli Powder 50g",280,{"new":1}),
 ("Ginger Powder 100g",170,{}),("Garlic Powder 100g",160,{}),("Onion Flakes 200g",190,{}),("Kasuri Methi 50g",110,{}),("Star Anise 50g",200,{}),
 ("Nutmeg 50g",230,{}),("Mace 25g",260,{}),("Poppy Seeds 100g",310,{}),("Radhuni 100g",130,{}),("Shahi Jeera 100g",270,{}),
 ("Kitchen Spice Combo 6 Pack",890,{"combo":1,"cmp":1050}),("Premium Whole Spice Box",1290,{"combo":1})]],
"butter-spread":[("Cultured Butter 200g",380,{"g":"butter"}),("Cultured Butter 400g",690,{"g":"butter","cmp":760}),("Peanut Butter Crunchy 350g",420,{"g":"pb"}),("Peanut Butter Smooth 350g",420,{"g":"pb"}),("Almond Butter 250g",780,{"new":1})],
"functional-food":[(n,p,o) for n,p,o in [
 ("Chia Seeds 250g",340,{"x":["nuts-seeds"]}),("Flax Seeds 250g",220,{"x":["nuts-seeds"]}),("Pumpkin Seeds 250g",460,{"x":["nuts-seeds"]}),("Sunflower Seeds 250g",280,{"x":["nuts-seeds"]}),("Quinoa 500g",620,{"x":["whole-grain"]}),
 ("Rolled Oats 500g",310,{"x":["whole-grain"]}),("Steel Cut Oats 500g",360,{}),("Moringa Powder 100g",290,{}),("Ashwagandha Powder 100g",420,{}),("Turmeric Latte Mix 150g",340,{"new":1}),
 ("Apple Cider Vinegar 500ml",480,{}),("Organic Coconut Sugar 400g",390,{}),("Pink Himalayan Salt 500g",180,{}),("Rock Salt 500g",90,{}),("Spirulina Powder 100g",690,{}),
 ("Wheatgrass Powder 100g",380,{}),("Beetroot Powder 100g",320,{}),("Amla Powder 100g",240,{}),("Triphala Powder 100g",270,{}),("Isabgul Husk 100g",210,{}),
 ("Tokma Seeds 100g",150,{}),("Barley Powder 400g",260,{}),("Millet Mix 500g",290,{"x":["whole-grain"]}),("Protein Seed Mix 400g",540,{"combo":1}),("Morning Wellness Combo",1190,{"combo":1,"cmp":1380}),("Black Seed Honey Mix 350g",720,{"x":["honey"]})]],
"pickle":[(n,p,o) for n,p,o in [
 ("Mango Pickle 400g",280,{"g":"mango-pickle"}),("Mango Pickle 800g",490,{"g":"mango-pickle"}),("Green Mango Pickle 400g",270,{}),("Garlic Pickle 300g",310,{}),("Mixed Vegetable Pickle 400g",250,{}),
 ("Olive Pickle 400g",340,{}),("Boroi Pickle 400g",240,{}),("Tetul Pickle 300g",220,{}),("Amra Pickle 400g",260,{}),("Chalta Pickle 400g",270,{}),
 ("Naga Chilli Pickle 200g",330,{"new":1}),("Green Chilli Pickle 300g",230,{}),("Lemon Pickle 300g",240,{}),("Karonda Pickle 300g",260,{}),("Amloki Pickle 300g",250,{}),
 ("Beef Pickle 300g",560,{}),("Chicken Pickle 300g",480,{}),("Dry Fish Pickle 250g",420,{"x":["dry-fish"]}),("Shrimp Balachao 200g",490,{}),("Bombay Morich Achar 200g",310,{}),
 ("Sweet Mango Achar 400g",290,{}),("Tok Jhal Misty Achar 400g",275,{}),("Pickle Lovers Combo 4 Jars",990,{"combo":1,"cmp":1150})]],
"nuts-seeds":[("Roasted Almonds 250g",620,{"g":"almond"}),("Raw Almonds 500g",1080,{"g":"almond","cmp":1200}),("Cashew Nuts 250g",580,{}),("Walnuts 250g",640,{}),("Pistachios 250g",890,{}),("Mixed Nuts 400g",850,{"combo":1}),("Raisins Golden 400g",380,{}),("Black Raisins 400g",420,{}),("Dried Apricots 300g",460,{}),("Dried Figs 300g",720,{}),("Roasted Peanuts 400g",220,{}),("Trail Mix 400g",590,{"combo":1,"new":1}),("Hazelnuts 200g",760,{}),("Nut and Seed Combo",1450,{"combo":1,"cmp":1650})],
"honey":[("Sundarbans Honey 250g",590,{"g":"sundarbans"}),("Sundarbans Honey 500g",1080,{"g":"sundarbans","cmp":1200}),("Sundarbans Honey 1kg",1980,{"g":"sundarbans"}),("Mustard Flower Honey 500g",540,{"g":"mustard-honey"}),("Mustard Flower Honey 1kg",980,{"g":"mustard-honey"}),("Litchi Flower Honey 500g",620,{}),("Kalojira Honey 500g",780,{}),("Raw Wild Honey 350g",690,{}),("Honeycomb Jar 400g",920,{"new":1}),("Ginger Infused Honey 300g",480,{"x":["functional-food"]}),("Honey Combo 3 Jars",1690,{"combo":1,"cmp":1900}),("Honey and Ghee Combo",1790,{"combo":1,"x":["ghee-oil"]})],
"whole-grain":[("Red Rice 2kg",340,{}),("Black Rice 1kg",420,{}),("Chinigura Rice 2kg",380,{}),("Brown Rice 2kg",320,{}),("Whole Wheat Atta 2kg",260,{}),("Red Atta 2kg",290,{}),("Barley 1kg",240,{}),("Foxtail Millet 500g",280,{}),("Multigrain Flour 1kg",310,{"new":1}),("Deshi Lentil 1kg",210,{}),("Chickpeas 1kg",230,{})],
"dry-fish":[("Churi Dry Fish 250g",520,{}),("Loitta Dry Fish 250g",380,{}),("Kachki Dry Fish 200g",340,{}),("Puti Dry Fish 200g",300,{}),("Rupchanda Dry Fish 250g",890,{}),("Dry Fish Combo",1090,{"combo":1})],
"beverage":[("Organic Black Tea 200g",260,{"b":"Ceylon Hills"}),("Green Tea 100g",340,{"b":"Ceylon Hills","x":["functional-food"]}),("Masala Tea 200g",320,{})],
}
