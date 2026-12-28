-- Optional: the four 2027 books, ready for their PDFs. Prices are starting points — change them in Admin → PDF books.
-- A book appears in the shop once at least one language PDF is uploaded.
insert into public.pdf_products (slug, name, description, price, mrp, tags, active, member_included, sort) values
('ekadashi-vrat-katha-2027',
 '{"en":"Ekadashi Vrat Katha & Puja Vidhi 2027","hi":"एकादशी व्रत कथा एवं पूजा विधि 2027","bn":"একাদশী ব্রতকথা ও পূজাবিধি ২০২৭"}',
 '{"en":"All 25 Ekadashis of 2027 — dates, parana times for your city, puja vidhi, samagri and every katha","hi":"2027 की सभी 25 एकादशियाँ — तिथि, पारण समय, पूजा विधि, सामग्री और सभी कथाएँ","bn":"২০২৭-এর ২৫টি একাদশী — তিথি, পারণের সময়, পূজাবিধি, উপকরণ ও সব ব্রতকথা"}',
 149, 299, '{ekadashi,vrat,2027}', true, true, 10),
('home-vastu-guide',
 '{"en":"Complete Home Vastu Guide","hi":"संपूर्ण गृह वास्तु गाइड","bn":"সম্পূর্ণ গৃহ বাস্তু গাইড"}',
 '{"en":"Every room and direction, the 32 entrance padas, simple remedies and griha pravesh with 2027 dates","hi":"हर कमरा और दिशा, मुख्य द्वार के 32 पद, सरल उपाय और 2027 के शुभ दिनों सहित गृह प्रवेश","bn":"প্রতিটি ঘর ও দিক, প্রধান দরজার ৩২ পদ, সহজ প্রতিকার ও ২০২৭-এর শুভ দিনসহ গৃহপ্রবেশ"}',
 199, 399, '{vastu,home}', true, true, 20),
('vastu-flats',
 '{"en":"Vastu for Flats & Apartments","hi":"फ्लैट व अपार्टमेंट के लिए वास्तु","bn":"ফ্ল্যাট ও অ্যাপার্টমেন্টের বাস্তু"}',
 '{"en":"Vastu without breaking walls — entrance, rooms, balcony, a buying scorecard and griha pravesh","hi":"बिना तोड़-फोड़ के वास्तु — मुख्य द्वार, कमरे, बालकनी, खरीदने का स्कोरकार्ड और गृह प्रवेश","bn":"দেয়াল না ভেঙে বাস্তু — দরজা, ঘর, বারান্দা, কেনার স্কোরকার্ড ও গৃহপ্রবেশ"}',
 149, 299, '{vastu,flat}', true, true, 30),
('vastu-office',
 '{"en":"Shop & Office Vastu","hi":"दुकान व कार्यालय वास्तु","bn":"দোকান ও অফিসের বাস্তু"}',
 '{"en":"Owner''s seat, cash counter, stock and cabins — plus opening-day puja and 2027 business muhurats","hi":"मालिक की सीट, गल्ला, माल और केबिन — साथ में उद्घाटन पूजा और 2027 के व्यापार मुहूर्त","bn":"মালিকের আসন, ক্যাশ কাউন্টার, মাল ও কেবিন — সঙ্গে উদ্বোধনী পূজা ও ২০২৭-এর ব্যবসার মুহূর্ত"}',
 149, 299, '{vastu,business}', true, true, 40)
on conflict (slug) do nothing;
