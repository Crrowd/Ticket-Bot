# Seite „Leichte Sprache“ mit Sprachwahl (02.12.2026).
# Jede Sprache hat dieselben Abschnitte. Nur Angaben, die auch auf den anderen Seiten stehen.
# Texte ändern: einfach den Satz in der passenden Sprache unten anpassen und build.py laufen lassen.
#
# Bausteine in "p":  "Text"                     -> normaler Absatz
#                    ("zeit", "Text")           -> Kasten mit Uhr (Öffnungszeit)
#                    ("liste", [(anker, Text)]) -> Liste mit Sprungmarken
#                    ("link", ziel, "Text")     -> Link mit Pfeil
#                    ("tage",)                  -> Schließtage-Karte + Liste (live)
#                    ("knoepfe", "krank"|"platz", "Anrufen-Text", "E-Mail-Text")
#                    ("google", "Linktext")     -> ganze Website über Google Übersetzer öffnen

ADRESSE = "Katholischer Kinder- und Jugend·hort Grombühl<br>Lindlein·straße 20<br>97080 Würzburg"
ADRESSE_X = "Katholischer Kinder- und Jugendhort Grombühl<br>Lindleinstraße 20<br>97080 Würzburg"
NAME = "Katholischer Kinder- und Jugendhort Grombühl"
TEL = '<bdi dir="ltr">0931&nbsp;2789892&nbsp;0</bdi>'

SPRACHEN = {
"de": {"knopf": "Deutsch (Leichte Sprache)", "dir": "ltr", "marke": "Leichte Sprache",
  "h1": "Unsere Kita in Leichter Sprache", "intro": "Hier erklären wir unsere Kita mit einfachen Worten.",
  "bloecke": [
    ("wer", "home", "Wer sind wir?", ["Wir sind eine Kita in Würzburg.", "Kita ist das kurze Wort für: Kinder·tages·stätte.",
        "Unsere Kita heißt: Katholischer Kinder- und Jugend·hort Grombühl.", "Bei uns gibt es 3 Bereiche:",
        ("liste", [("krippe", "Kinder·krippe"), ("kiga", "Kinder·garten"), ("hort", "Kinder·hort")])]),
    ("krippe", "users", "Die Kinder·krippe", ["Die Kinder·krippe ist für kleine Kinder.", "Die Kinder sind mindestens 11 Monate alt.",
        "Die Kinder bleiben bis zum August in dem Jahr, in dem sie 3 Jahre alt werden.",
        ("zeit", "Montag bis Freitag<br>von 6:45 Uhr bis 16:30 Uhr"), "Sie bringen Ihr Kind bis 9:00 Uhr."]),
    ("kiga", "star", "Der Kinder·garten", ["Der Kinder·garten ist für Kinder ab 3 Jahren.", "Die Kinder bleiben, bis sie in die Schule kommen.",
        ("zeit", "Montag bis Freitag<br>von 6:45 Uhr bis 16:30 Uhr"), "Sie brauchen eine längere Betreuung?<br>Dann können Sie bis 18:00 Uhr dazu·buchen."]),
    ("hort", "book", "Der Kinder·hort", ["Der Kinder·hort ist für Schul·kinder.", "Die Kinder kommen nach der Schule zu uns.",
        "Die Kinder machen bei uns ihre Haus·aufgaben.<br>Wir helfen dabei.", "Auch in den Schul·ferien ist der Hort offen.",
        ("zeit", "Montag bis Freitag<br>von 6:45 Uhr bis 18:00 Uhr")]),
    ("essen", "pot", "Das Essen", ["Wir haben eine eigene Küche.", "2 Köchinnen kochen jeden Tag frisch.",
        ("link", "aktuelles.html#speiseplan", "Hier sehen Sie das Essen von dieser Woche")]),
    ("zu", "calendar", "Wann ist die Kita zu?", ["An manchen Tagen ist die Kita zu.", "Diese Tage heißen: Schließ·tage.",
        "Hier sehen Sie: Ist die Kita heute offen? Wann ist die Kita zu?", ("tage",)]),
    ("krank", "phone", "Ihr Kind ist krank?", ["Dann bleibt Ihr Kind zu Hause.", "Bitte sagen Sie uns früh am Morgen Bescheid.",
        "Rufen Sie uns an.<br>Oder schreiben Sie uns eine E-Mail.", ("knoepfe", "krank", "Anrufen", "E-Mail schreiben")]),
    ("platz", "mail", "Sie möchten einen Platz für Ihr Kind?", ["Dann rufen Sie uns an.<br>Oder schreiben Sie uns eine E-Mail.",
        "Sie möchten die Kita vorher ansehen?<br>Das geht gern.<br>Bitte machen Sie vorher einen Termin mit uns aus.",
        ("knoepfe", "platz", "Anrufen", "E-Mail schreiben")]),
    ("weg", "pin", "So finden Sie uns", [ADRESSE, ("link", "KARTE", "Weg auf der Karte zeigen")]),
  ],
  "schluss": 'Sie möchten mehr wissen?<br>Hier gibt es alle Seiten in normaler Sprache: <a class="lsp-link" href="index.html">Zur Start·seite&#8288;{pfeil}</a>'},

"en": {"knopf": "English", "dt": "Englisch", "dir": "ltr", "marke": "Simply explained",
  "h1": "Our Kita – simply explained", "intro": "Here we explain our Kita in simple words.",
  "bloecke": [
    ("wer", "home", "Who are we?", ["We are a Kita in Würzburg.", "Kita means: day care for children.",
        f"Our Kita is called: {NAME}.", "We have 3 areas:",
        ("liste", [("krippe", "Kinderkrippe (crèche for babies and toddlers)"), ("kiga", "Kindergarten (for children from 3 years)"), ("hort", "Kinderhort (care after school)")])]),
    ("krippe", "users", "The Kinderkrippe", ["The Kinderkrippe is for small children.", "The children are 11 months or older.",
        "The children stay until August of the year in which they turn 3.",
        ("zeit", "Monday to Friday<br>from 6:45 to 16:30"), "Please bring your child by 9:00."]),
    ("kiga", "star", "The Kindergarten", ["The Kindergarten is for children from 3 years.", "The children stay until they start school.",
        ("zeit", "Monday to Friday<br>from 6:45 to 16:30"), "You need care for longer?<br>You can book extra care until 18:00."]),
    ("hort", "book", "The Kinderhort", ["The Kinderhort is for school children.", "The children come to us after school.",
        "The children do their homework here.<br>We help them.", "The Hort is also open in the school holidays.",
        ("zeit", "Monday to Friday<br>from 6:45 to 18:00")]),
    ("essen", "pot", "Food", ["We have our own kitchen.", "2 cooks cook fresh food every day.",
        ("link", "aktuelles.html#speiseplan", "See this week’s menu (in German)")]),
    ("zu", "calendar", "When is the Kita closed?", ["The Kita is closed on some days.",
        "Here you can see: Is the Kita open today? When is it closed?", ("tage",)]),
    ("krank", "phone", "Is your child sick?", ["Then your child stays at home.", "Please tell us early in the morning.",
        "Call us.<br>Or send us an e-mail.", "The e-mail is already written in German. Just fill in the empty lines.",
        ("knoepfe", "krank", "Call", "Write an e-mail")]),
    ("platz", "mail", "Would you like a place for your child?", ["Call us.<br>Or send us an e-mail.",
        "Would you like to see the Kita first?<br>You are welcome.<br>Please make an appointment with us first.",
        ("knoepfe", "platz", "Call", "Write an e-mail")]),
    ("weg", "pin", "How to find us", [ADRESSE_X, ("link", "KARTE", "Show the way on the map")]),
    ("ganz", "search", "The whole website in English", ["Google can translate our whole website.",
        "The translation is automatic. It can contain mistakes.", "When you click, the page opens at Google.",
        ("google", "Open the website in English (Google Translate)")]),
  ]},

"tr": {"knopf": "Türkçe", "dt": "Türkisch", "dir": "ltr", "marke": "Basit anlatım",
  "h1": "Kita’mız – basit anlatım", "intro": "Burada Kita’mızı basit kelimelerle anlatıyoruz.",
  "bloecke": [
    ("wer", "home", "Biz kimiz?", ["Würzburg’da bir Kita’yız.", "Kita: çocuklar için gündüz bakım yeri demektir.",
        f"Kita’mızın adı: {NAME}.", "Bizde 3 bölüm var:",
        ("liste", [("krippe", "Kinderkrippe (bebekler ve küçük çocuklar için kreş)"), ("kiga", "Kindergarten (3 yaşından itibaren anaokulu)"), ("hort", "Kinderhort (okul sonrası bakım)")])]),
    ("krippe", "users", "Kinderkrippe (kreş)", ["Kreş küçük çocuklar içindir.", "Çocuklar en az 11 aylıktır.",
        "Çocuklar, 3 yaşına girdikleri yılın Ağustos ayına kadar kalır.",
        ("zeit", "Pazartesi – Cuma<br>06:45 – 16:30"), "Lütfen çocuğunuzu saat 09:00’a kadar getirin."]),
    ("kiga", "star", "Kindergarten (anaokulu)", ["Anaokulu 3 yaşından itibaren çocuklar içindir.", "Çocuklar okula başlayana kadar kalır.",
        ("zeit", "Pazartesi – Cuma<br>06:45 – 16:30"), "Daha uzun bakım mı gerekiyor?<br>Saat 18:00’e kadar ek bakım alabilirsiniz."]),
    ("hort", "book", "Kinderhort (okul sonrası)", ["Hort okul çocukları içindir.", "Çocuklar okuldan sonra bize gelir.",
        "Çocuklar ödevlerini burada yapar.<br>Biz yardım ederiz.", "Hort okul tatillerinde de açıktır.",
        ("zeit", "Pazartesi – Cuma<br>06:45 – 18:00")]),
    ("essen", "pot", "Yemek", ["Kendi mutfağımız var.", "2 aşçı her gün taze yemek pişirir.",
        ("link", "aktuelles.html#speiseplan", "Bu haftanın yemek listesi (Almanca)")]),
    ("zu", "calendar", "Kita ne zaman kapalı?", ["Kita bazı günlerde kapalıdır.",
        "Burada görebilirsiniz: Kita bugün açık mı? Ne zaman kapalı?", ("tage",)]),
    ("krank", "phone", "Çocuğunuz hasta mı?", ["O zaman çocuğunuz evde kalır.", "Lütfen sabah erkenden bize haber verin.",
        "Bizi arayın.<br>Ya da bize e-posta yazın.", "E-posta Almanca olarak hazırdır. Sadece boş satırları doldurun.",
        ("knoepfe", "krank", "Ara", "E-posta yaz")]),
    ("platz", "mail", "Çocuğunuz için yer mi istiyorsunuz?", ["Bizi arayın.<br>Ya da bize e-posta yazın.",
        "Önce Kita’yı görmek mi istiyorsunuz?<br>Memnuniyetle.<br>Lütfen önce bizimle randevu alın.",
        ("knoepfe", "platz", "Ara", "E-posta yaz")]),
    ("weg", "pin", "Bizi nasıl bulursunuz", [ADRESSE_X, ("link", "KARTE", "Yolu haritada göster")]),
    ("ganz", "search", "Tüm web sitesi Türkçe", ["Google tüm web sitemizi çevirebilir.",
        "Çeviri otomatiktir. Hatalar olabilir.", "Tıkladığınızda sayfa Google’da açılır.",
        ("google", "Web sitesini Türkçe aç (Google Çeviri)")]),
  ]},

"ar": {"knopf": "العربية", "dt": "Arabisch", "dir": "rtl", "marke": "شرح بسيط",
  "h1": "الـ Kita عندنا – شرح بسيط", "intro": "هنا نشرح الـ Kita عندنا بكلمات بسيطة.",
  "bloecke": [
    ("wer", "home", "من نحن؟", ["نحن Kita في مدينة فورتسبورغ (Würzburg).", "Kita تعني: مكان لرعاية الأطفال خلال النهار.",
        f"اسم الـ Kita عندنا: <bdi>{NAME}</bdi>.", "عندنا 3 أقسام:",
        ("liste", [("krippe", "Kinderkrippe (حضانة للرضّع والأطفال الصغار)"), ("kiga", "Kindergarten (روضة للأطفال من عمر 3 سنوات)"), ("hort", "Kinderhort (رعاية بعد المدرسة)")])]),
    ("krippe", "users", "Kinderkrippe (الحضانة)", ["الحضانة للأطفال الصغار.", "عمر الأطفال 11 شهرًا أو أكثر.",
        "يبقى الأطفال حتى شهر أغسطس من السنة التي يبلغون فيها 3 سنوات.",
        ("zeit", "من الاثنين إلى الجمعة<br>من <bdi dir=\"ltr\">6:45</bdi> حتى <bdi dir=\"ltr\">16:30</bdi>"), "من فضلكم أحضروا طفلكم حتى الساعة <bdi dir=\"ltr\">9:00</bdi>."]),
    ("kiga", "star", "Kindergarten (الروضة)", ["الروضة للأطفال من عمر 3 سنوات.", "يبقى الأطفال حتى دخول المدرسة.",
        ("zeit", "من الاثنين إلى الجمعة<br>من <bdi dir=\"ltr\">6:45</bdi> حتى <bdi dir=\"ltr\">16:30</bdi>"), "تحتاجون رعاية أطول؟<br>يمكنكم حجز رعاية إضافية حتى الساعة <bdi dir=\"ltr\">18:00</bdi>."]),
    ("hort", "book", "Kinderhort (بعد المدرسة)", ["الـ Hort لأطفال المدارس.", "يأتي الأطفال إلينا بعد المدرسة.",
        "يقوم الأطفال بواجباتهم المدرسية عندنا.<br>ونحن نساعدهم.", "الـ Hort مفتوح أيضًا في العطل المدرسية.",
        ("zeit", "من الاثنين إلى الجمعة<br>من <bdi dir=\"ltr\">6:45</bdi> حتى <bdi dir=\"ltr\">18:00</bdi>")]),
    ("essen", "pot", "الطعام", ["عندنا مطبخ خاص.", "طاهيتان تطبخان طعامًا طازجًا كل يوم.",
        ("link", "aktuelles.html#speiseplan", "قائمة طعام هذا الأسبوع (بالألمانية)")]),
    ("zu", "calendar", "متى تكون الـ Kita مغلقة؟", ["الـ Kita مغلقة في بعض الأيام.",
        "هنا ترون: هل الـ Kita مفتوحة اليوم؟ متى تكون مغلقة؟", ("tage",)]),
    ("krank", "phone", "طفلكم مريض؟", ["عندها يبقى طفلكم في البيت.", "من فضلكم أخبرونا في الصباح الباكر.",
        "اتصلوا بنا.<br>أو اكتبوا لنا بريدًا إلكترونيًا.", "البريد الإلكتروني جاهز باللغة الألمانية. املؤوا فقط الأسطر الفارغة.",
        ("knoepfe", "krank", "اتصال", "كتابة بريد إلكتروني")]),
    ("platz", "mail", "تريدون مكانًا لطفلكم؟", ["اتصلوا بنا.<br>أو اكتبوا لنا بريدًا إلكترونيًا.",
        "تريدون رؤية الـ Kita أولًا؟<br>أهلًا وسهلًا.<br>من فضلكم حدّدوا موعدًا معنا قبل ذلك.",
        ("knoepfe", "platz", "اتصال", "كتابة بريد إلكتروني")]),
    ("weg", "pin", "كيف تجدوننا", [f'<bdi dir="ltr">{ADRESSE_X}</bdi>', ("link", "KARTE", "عرض الطريق على الخريطة")]),
    ("ganz", "search", "الموقع كاملًا بالعربية", ["يمكن لـ Google ترجمة موقعنا بالكامل.",
        "الترجمة آلية. قد تحتوي على أخطاء.", "عند الضغط تُفتح الصفحة عند Google.",
        ("google", "افتح الموقع بالعربية (ترجمة Google)")]),
  ]},

"uk": {"knopf": "Українська", "dt": "Ukrainisch", "dir": "ltr", "marke": "Простими словами",
  "h1": "Наша Kita – простими словами", "intro": "Тут ми пояснюємо нашу Kita простими словами.",
  "bloecke": [
    ("wer", "home", "Хто ми?", ["Ми – Kita у Вюрцбурзі (Würzburg).", "Kita означає: місце, де вдень доглядають за дітьми.",
        f"Наша Kita називається: {NAME}.", "У нас є 3 відділення:",
        ("liste", [("krippe", "Kinderkrippe (ясла для малюків)"), ("kiga", "Kindergarten (садок для дітей від 3 років)"), ("hort", "Kinderhort (догляд після школи)")])]),
    ("krippe", "users", "Kinderkrippe (ясла)", ["Ясла – для маленьких дітей.", "Дітям щонайменше 11 місяців.",
        "Діти залишаються до серпня того року, коли їм виповнюється 3 роки.",
        ("zeit", "З понеділка до п’ятниці<br>з 6:45 до 16:30"), "Будь ласка, приводьте дитину до 9:00."]),
    ("kiga", "star", "Kindergarten (садок)", ["Садок – для дітей від 3 років.", "Діти залишаються, доки не підуть до школи.",
        ("zeit", "З понеділка до п’ятниці<br>з 6:45 до 16:30"), "Потрібен довший догляд?<br>Можна додатково забронювати догляд до 18:00."]),
    ("hort", "book", "Kinderhort (після школи)", ["Hort – для школярів.", "Діти приходять до нас після школи.",
        "Діти роблять у нас домашні завдання.<br>Ми допомагаємо.", "Hort працює також під час шкільних канікул.",
        ("zeit", "З понеділка до п’ятниці<br>з 6:45 до 18:00")]),
    ("essen", "pot", "Харчування", ["У нас є власна кухня.", "2 кухарки щодня готують свіжу їжу.",
        ("link", "aktuelles.html#speiseplan", "Меню на цей тиждень (німецькою)")]),
    ("zu", "calendar", "Коли Kita зачинена?", ["У деякі дні Kita зачинена.",
        "Тут видно: чи відкрита Kita сьогодні? Коли вона зачинена?", ("tage",)]),
    ("krank", "phone", "Ваша дитина захворіла?", ["Тоді дитина залишається вдома.", "Будь ласка, повідомте нас рано вранці.",
        "Зателефонуйте нам.<br>Або напишіть нам електронного листа.", "Лист уже підготовлений німецькою. Просто заповніть порожні рядки.",
        ("knoepfe", "krank", "Зателефонувати", "Написати листа")]),
    ("platz", "mail", "Хочете місце для дитини?", ["Зателефонуйте нам.<br>Або напишіть нам електронного листа.",
        "Хочете спершу подивитися Kita?<br>Будь ласка.<br>Домовтеся з нами про зустріч заздалегідь.",
        ("knoepfe", "platz", "Зателефонувати", "Написати листа")]),
    ("weg", "pin", "Як нас знайти", [ADRESSE_X, ("link", "KARTE", "Показати дорогу на мапі")]),
    ("ganz", "search", "Весь сайт українською", ["Google може перекласти весь наш сайт.",
        "Переклад автоматичний. Можливі помилки.", "Після натискання сторінка відкриється в Google.",
        ("google", "Відкрити сайт українською (Google Перекладач)")]),
  ]},

"ru": {"knopf": "Русский", "dt": "Russisch", "dir": "ltr", "marke": "Простыми словами",
  "h1": "Наша Kita – простыми словами", "intro": "Здесь мы объясняем нашу Kita простыми словами.",
  "bloecke": [
    ("wer", "home", "Кто мы?", ["Мы – Kita в Вюрцбурге (Würzburg).", "Kita означает: место, где днём присматривают за детьми.",
        f"Наша Kita называется: {NAME}.", "У нас 3 отделения:",
        ("liste", [("krippe", "Kinderkrippe (ясли для малышей)"), ("kiga", "Kindergarten (детский сад для детей от 3 лет)"), ("hort", "Kinderhort (присмотр после школы)")])]),
    ("krippe", "users", "Kinderkrippe (ясли)", ["Ясли – для маленьких детей.", "Детям не меньше 11 месяцев.",
        "Дети остаются до августа того года, в котором им исполняется 3 года.",
        ("zeit", "С понедельника по пятницу<br>с 6:45 до 16:30"), "Пожалуйста, приводите ребёнка до 9:00."]),
    ("kiga", "star", "Kindergarten (детский сад)", ["Детский сад – для детей от 3 лет.", "Дети остаются, пока не пойдут в школу.",
        ("zeit", "С понедельника по пятницу<br>с 6:45 до 16:30"), "Нужен более долгий присмотр?<br>Можно дополнительно забронировать время до 18:00."]),
    ("hort", "book", "Kinderhort (после школы)", ["Hort – для школьников.", "Дети приходят к нам после школы.",
        "Дети делают у нас домашние задания.<br>Мы помогаем.", "Hort открыт и во время школьных каникул.",
        ("zeit", "С понедельника по пятницу<br>с 6:45 до 18:00")]),
    ("essen", "pot", "Питание", ["У нас есть своя кухня.", "2 повара каждый день готовят свежую еду.",
        ("link", "aktuelles.html#speiseplan", "Меню на эту неделю (на немецком)")]),
    ("zu", "calendar", "Когда Kita закрыта?", ["В некоторые дни Kita закрыта.",
        "Здесь видно: открыта ли Kita сегодня? Когда она закрыта?", ("tage",)]),
    ("krank", "phone", "Ваш ребёнок заболел?", ["Тогда ребёнок остаётся дома.", "Пожалуйста, сообщите нам рано утром.",
        "Позвоните нам.<br>Или напишите нам письмо по электронной почте.", "Письмо уже подготовлено на немецком. Просто заполните пустые строки.",
        ("knoepfe", "krank", "Позвонить", "Написать письмо")]),
    ("platz", "mail", "Хотите место для ребёнка?", ["Позвоните нам.<br>Или напишите нам письмо.",
        "Хотите сначала посмотреть Kita?<br>Пожалуйста.<br>Договоритесь с нами о встрече заранее.",
        ("knoepfe", "platz", "Позвонить", "Написать письмо")]),
    ("weg", "pin", "Как нас найти", [ADRESSE_X, ("link", "KARTE", "Показать дорогу на карте")]),
    ("ganz", "search", "Весь сайт на русском", ["Google может перевести весь наш сайт.",
        "Перевод автоматический. Возможны ошибки.", "После нажатия страница откроется в Google.",
        ("google", "Открыть сайт на русском (Google Переводчик)")]),
  ]},

"ro": {"knopf": "Română", "dt": "Rumänisch", "dir": "ltr", "marke": "Explicat simplu",
  "h1": "Kita noastră – explicată simplu", "intro": "Aici explicăm Kita noastră în cuvinte simple.",
  "bloecke": [
    ("wer", "home", "Cine suntem?", ["Suntem o Kita în Würzburg.", "Kita înseamnă: un loc unde copiii sunt îngrijiți în timpul zilei.",
        f"Kita noastră se numește: {NAME}.", "Avem 3 secții:",
        ("liste", [("krippe", "Kinderkrippe (creșă pentru copii mici)"), ("kiga", "Kindergarten (grădiniță de la 3 ani)"), ("hort", "Kinderhort (îngrijire după școală)")])]),
    ("krippe", "users", "Kinderkrippe (creșa)", ["Creșa este pentru copii mici.", "Copiii au cel puțin 11 luni.",
        "Copiii rămân până în luna august a anului în care împlinesc 3 ani.",
        ("zeit", "De luni până vineri<br>de la 6:45 până la 16:30"), "Vă rugăm să aduceți copilul până la ora 9:00."]),
    ("kiga", "star", "Kindergarten (grădinița)", ["Grădinița este pentru copii de la 3 ani.", "Copiii rămân până încep școala.",
        ("zeit", "De luni până vineri<br>de la 6:45 până la 16:30"), "Aveți nevoie de îngrijire mai lungă?<br>Puteți rezerva în plus până la ora 18:00."]),
    ("hort", "book", "Kinderhort (după școală)", ["Hort-ul este pentru școlari.", "Copiii vin la noi după școală.",
        "Copiii își fac temele la noi.<br>Noi îi ajutăm.", "Hort-ul este deschis și în vacanțele școlare.",
        ("zeit", "De luni până vineri<br>de la 6:45 până la 18:00")]),
    ("essen", "pot", "Mâncarea", ["Avem bucătăria noastră.", "2 bucătărese gătesc proaspăt în fiecare zi.",
        ("link", "aktuelles.html#speiseplan", "Meniul din această săptămână (în germană)")]),
    ("zu", "calendar", "Când este Kita închisă?", ["În unele zile Kita este închisă.",
        "Aici vedeți: este Kita deschisă azi? Când este închisă?", ("tage",)]),
    ("krank", "phone", "Copilul dumneavoastră este bolnav?", ["Atunci copilul rămâne acasă.", "Vă rugăm să ne anunțați dimineața devreme.",
        "Sunați-ne.<br>Sau scrieți-ne un e-mail.", "E-mailul este deja pregătit în germană. Completați doar rândurile goale.",
        ("knoepfe", "krank", "Sunați", "Scrieți un e-mail")]),
    ("platz", "mail", "Doriți un loc pentru copilul dumneavoastră?", ["Sunați-ne.<br>Sau scrieți-ne un e-mail.",
        "Doriți să vedeți mai întâi Kita?<br>Cu plăcere.<br>Vă rugăm să faceți mai întâi o programare.",
        ("knoepfe", "platz", "Sunați", "Scrieți un e-mail")]),
    ("weg", "pin", "Cum ne găsiți", [ADRESSE_X, ("link", "KARTE", "Arată drumul pe hartă")]),
    ("ganz", "search", "Tot site-ul în română", ["Google poate traduce tot site-ul nostru.",
        "Traducerea este automată. Pot apărea greșeli.", "Când apăsați, pagina se deschide la Google.",
        ("google", "Deschide site-ul în română (Google Traducere)")]),
  ]},
"pl": {"knopf": "Polski", "dt": "Polnisch", "dir": "ltr", "marke": "Prosto wyjaśnione",
  "h1": "Nasza Kita – prosto wyjaśnione", "intro": "Tutaj wyjaśniamy naszą Kitę prostymi słowami.",
  "bloecke": [
    ("wer", "home", "Kim jesteśmy?", ["Jesteśmy Kitą w Würzburgu.", "Kita oznacza: miejsce, gdzie dzieci są pod opieką w ciągu dnia.",
        f"Nasza Kita nazywa się: {NAME}.", "Mamy 3 działy:",
        ("liste", [("krippe", "Kinderkrippe (żłobek dla małych dzieci)"), ("kiga", "Kindergarten (przedszkole od 3 lat)"), ("hort", "Kinderhort (opieka po szkole)")])]),
    ("krippe", "users", "Kinderkrippe (żłobek)", ["Żłobek jest dla małych dzieci.", "Dzieci mają co najmniej 11 miesięcy.",
        "Dzieci zostają do sierpnia roku, w którym kończą 3 lata.",
        ("zeit", "Od poniedziałku do piątku<br>od 6:45 do 16:30"), "Prosimy przyprowadzić dziecko do 9:00."]),
    ("kiga", "star", "Kindergarten (przedszkole)", ["Przedszkole jest dla dzieci od 3 lat.", "Dzieci zostają, aż pójdą do szkoły.",
        ("zeit", "Od poniedziałku do piątku<br>od 6:45 do 16:30"), "Potrzebują Państwo dłuższej opieki?<br>Można dodatkowo zarezerwować opiekę do 18:00."]),
    ("hort", "book", "Kinderhort (po szkole)", ["Hort jest dla dzieci w wieku szkolnym.", "Dzieci przychodzą do nas po szkole.",
        "Dzieci odrabiają u nas lekcje.<br>Pomagamy im.", "Hort jest otwarty także w ferie szkolne.",
        ("zeit", "Od poniedziałku do piątku<br>od 6:45 do 18:00")]),
    ("essen", "pot", "Jedzenie", ["Mamy własną kuchnię.", "2 kucharki codziennie gotują świeże jedzenie.",
        ("link", "aktuelles.html#speiseplan", "Jadłospis na ten tydzień (po niemiecku)")]),
    ("zu", "calendar", "Kiedy Kita jest zamknięta?", ["W niektóre dni Kita jest zamknięta.",
        "Tutaj widać: czy Kita jest dziś otwarta? Kiedy jest zamknięta?", ("tage",)]),
    ("krank", "phone", "Dziecko jest chore?", ["Wtedy dziecko zostaje w domu.", "Prosimy dać nam znać wcześnie rano.",
        "Prosimy do nas zadzwonić.<br>Albo napisać e-mail.", "E-mail jest już przygotowany po niemiecku. Wystarczy uzupełnić puste wiersze.",
        ("knoepfe", "krank", "Zadzwoń", "Napisz e-mail")]),
    ("platz", "mail", "Szukają Państwo miejsca dla dziecka?", ["Prosimy do nas zadzwonić.<br>Albo napisać e-mail.",
        "Chcą Państwo najpierw zobaczyć Kitę?<br>Zapraszamy.<br>Prosimy wcześniej umówić się z nami na termin.",
        ("knoepfe", "platz", "Zadzwoń", "Napisz e-mail")]),
    ("weg", "pin", "Jak nas znaleźć", [ADRESSE_X, ("link", "KARTE", "Pokaż drogę na mapie")]),
    ("ganz", "search", "Cała strona po polsku", ["Google może przetłumaczyć całą naszą stronę.",
        "Tłumaczenie jest automatyczne. Mogą być błędy.", "Po kliknięciu strona otworzy się w Google.",
        ("google", "Otwórz stronę po polsku (Tłumacz Google)")]),
  ]},

"fa": {"knopf": "فارسی", "dt": "Persisch", "dir": "rtl", "marke": "به زبان ساده",
  "h1": "Kita ما – به زبان ساده", "intro": "اینجا Kita خود را با کلمات ساده توضیح می‌دهیم.",
  "bloecke": [
    ("wer", "home", "ما چه کسی هستیم؟", ["ما یک Kita در شهر وورتسبورگ (Würzburg) هستیم.", "Kita یعنی: جایی که در طول روز از کودکان مراقبت می‌شود.",
        f"نام Kita ما: <bdi>{NAME}</bdi>.", "ما ۳ بخش داریم:",
        ("liste", [("krippe", "Kinderkrippe (مهدکودک برای نوزادان و کودکان خردسال)"), ("kiga", "Kindergarten (کودکستان برای کودکان از ۳ سالگی)"), ("hort", "Kinderhort (مراقبت بعد از مدرسه)")])]),
    ("krippe", "users", "Kinderkrippe (مهدکودک)", ["مهدکودک برای کودکان کوچک است.", "کودکان دست‌کم ۱۱ ماهه هستند.",
        "کودکان تا ماه اوت سالی که ۳ ساله می‌شوند، می‌مانند.",
        ("zeit", "دوشنبه تا جمعه<br>از <bdi dir=\"ltr\">6:45</bdi> تا <bdi dir=\"ltr\">16:30</bdi>"), "لطفاً کودک خود را تا ساعت <bdi dir=\"ltr\">9:00</bdi> بیاورید."]),
    ("kiga", "star", "Kindergarten (کودکستان)", ["کودکستان برای کودکان از ۳ سالگی است.", "کودکان تا شروع مدرسه می‌مانند.",
        ("zeit", "دوشنبه تا جمعه<br>از <bdi dir=\"ltr\">6:45</bdi> تا <bdi dir=\"ltr\">16:30</bdi>"), "به مراقبت طولانی‌تر نیاز دارید؟<br>می‌توانید مراقبت اضافه تا ساعت <bdi dir=\"ltr\">18:00</bdi> رزرو کنید."]),
    ("hort", "book", "Kinderhort (بعد از مدرسه)", ["Hort برای کودکان مدرسه‌ای است.", "کودکان بعد از مدرسه نزد ما می‌آیند.",
        "کودکان تکالیف مدرسه را اینجا انجام می‌دهند.<br>ما کمکشان می‌کنیم.", "Hort در تعطیلات مدرسه هم باز است.",
        ("zeit", "دوشنبه تا جمعه<br>از <bdi dir=\"ltr\">6:45</bdi> تا <bdi dir=\"ltr\">18:00</bdi>")]),
    ("essen", "pot", "غذا", ["ما آشپزخانهٔ خودمان را داریم.", "۲ آشپز هر روز غذای تازه می‌پزند.",
        ("link", "aktuelles.html#speiseplan", "برنامهٔ غذایی این هفته (به آلمانی)")]),
    ("zu", "calendar", "Kita چه زمانی بسته است؟", ["Kita در بعضی روزها بسته است.",
        "اینجا می‌بینید: آیا Kita امروز باز است؟ چه زمانی بسته است؟", ("tage",)]),
    ("krank", "phone", "کودک شما بیمار است؟", ["پس کودک در خانه می‌ماند.", "لطفاً صبح زود به ما خبر دهید.",
        "به ما زنگ بزنید.<br>یا برای ما ایمیل بنویسید.", "ایمیل از قبل به زبان آلمانی آماده است. فقط خط‌های خالی را پر کنید.",
        ("knoepfe", "krank", "تماس", "نوشتن ایمیل")]),
    ("platz", "mail", "برای کودک خود جا می‌خواهید؟", ["به ما زنگ بزنید.<br>یا برای ما ایمیل بنویسید.",
        "می‌خواهید اول Kita را ببینید؟<br>خوشحال می‌شویم.<br>لطفاً از قبل با ما وقت بگذارید.",
        ("knoepfe", "platz", "تماس", "نوشتن ایمیل")]),
    ("weg", "pin", "چطور ما را پیدا کنید", [f'<bdi dir="ltr">{ADRESSE_X}</bdi>', ("link", "KARTE", "نشان دادن راه روی نقشه")]),
    ("ganz", "search", "کل وب‌سایت به فارسی", ["Google می‌تواند کل وب‌سایت ما را ترجمه کند.",
        "ترجمه خودکار است. ممکن است اشتباه داشته باشد.", "با کلیک، صفحه در Google باز می‌شود.",
        ("google", "باز کردن وب‌سایت به فارسی (Google Translate)")]),
  ]},
}

KARTE = "https://www.google.com/maps/dir/?api=1&amp;destination=Lindleinstra%C3%9Fe%2020%2C%2097080%20W%C3%BCrzburg"


def google_link(site, code):
    """Ganze Website über den Google-Übersetzer (funktioniert erst, wenn die Seite online ist)."""
    host = site.split("//", 1)[1].strip("/")
    proxy = host.replace("-", "--").replace(".", "-") + ".translate.goog"
    return f"https://{proxy}/?_x_tr_sl=de&amp;_x_tr_tl={code}&amp;_x_tr_hl={code}"


def vorlesen(icon):
    """Knopf „Seite vorlesen“. main.js zeigt ihn nur, wenn das Gerät eine eigene deutsche Stimme hat."""
    return (f'<button class="btn btn-primary vl-knopf js-vorlesen" type="button" hidden><span class="vl-an">{icon("ton", 22)}</span>'
            f'<span class="vl-aus">{icon("stopp", 22)}</span><span class="vl-text">Seite vorlesen</span></button>')


SCHNELL = ["krank", "zu", "platz", "weg"]


def _bloecke(code, t, icon, krank_mail, platz_mail, site):
    pfeil = icon("right", 18)
    suf = "" if code == "de" else "-" + code
    schnell = {}
    bl = []
    for bid, ic, titel, inhalt in t["bloecke"]:
        h = []
        for x in inhalt:
            if isinstance(x, str):
                h.append(f"<p>{x}</p>")
            elif x[0] == "zeit":
                h.append(f'<p class="lsp-zeit">{icon("clock", 20)}<span>{x[1]}</span></p>')
            elif x[0] == "liste":
                h.append('<ul class="lsp-liste">' + "".join(f'<li><a href="#{a}{suf}">{txt}</a></li>' for a, txt in x[1]) + "</ul>")
            elif x[0] == "link":
                ziel = KARTE if x[1] == "KARTE" else x[1]
                ext = ' target="_blank" rel="noopener noreferrer"' if x[1] == "KARTE" else ""
                h.append(f'<p><a class="lsp-link" href="{ziel}"{ext}>{x[2]}&#8288;{pfeil}</a></p>')
            elif x[0] == "tage":
                h.append('<div class="yearline lsp-tage" data-yearline data-liste></div>')
            elif x[0] == "knoepfe":
                mail = krank_mail if x[1] == "krank" else platz_mail
                h.append(f'<div class="lsp-knoepfe"><a class="btn btn-primary" href="tel:+4993127898920">{icon("phone", 20)} {x[2]}: {TEL}</a>'
                         f'<a class="btn btn-accent" href="{mail}">{icon("mail", 20)} {x[3]}</a></div>')
            elif x[0] == "google":
                h.append(f'<p><a class="lsp-link" href="{google_link(site, code)}" target="_blank" rel="noopener noreferrer">{x[1]}&#8288;{pfeil}</a></p>')
        if bid in SCHNELL:
            schnell[bid] = f'<li><a href="#{bid}{suf}"><span class="lsp-zk" aria-hidden="true">{icon(ic, 22)}</span><span>{titel}</span></a></li>'
        bl.append(f'<section class="lsp-block reveal" id="{bid}{suf}"><span class="lsp-ic" aria-hidden="true">{icon(ic, 30)}</span>'
                  f'<div><h2>{titel}</h2>{"".join(h)}</div></section>')
    kopf = f'<header class="lsp-kopf"><p class="lsp-marke">{icon("book", 22)} {t["marke"]}</p><h1 id="h1{suf}">{t["h1"]}</h1><p>{t["intro"]}</p>{vorlesen(icon) if code == "de" else ""}</header>'
    schluss = f'<p class="lsp-normal reveal">{t["schluss"].format(pfeil=pfeil)}</p>' if "schluss" in t else ""
    # Abkürzungen ganz oben: dieselben Überschriften wie in den Karten darunter
    nav = f'<nav class="lsp-schnell no-print" aria-labelledby="h1{suf}"><ul>{"".join(schnell[b] for b in SCHNELL if b in schnell)}</ul></nav>'
    return kopf + nav + "".join(bl) + schluss


def zurueck(icon):
    """Knopf ganz oben: zurück zur normalen Startseite."""
    return (f'<a class="lsp-zurueck" href="index.html" lang="de" dir="ltr" translate="no">'
            f'<span class="lsp-zk" aria-hidden="true">{icon("left", 18)}</span><span>Zurück zur Originalversion</span></a>')


def leicht_seite(icon, krank_mail, platz_mail, site):
    """Leichte Sprache: nur Deutsch."""
    return (f'<div class="lsp"><div class="container lsp-in" lang="de"><div class="lsp-leiste">' + zurueck(icon) + '</div>'
            + _bloecke("de", SPRACHEN["de"], icon, krank_mail, platz_mail, site) + "</div></div>")


FREMD = [c for c in SPRACHEN if c != "de"]


def sprach_menue(icon, mid, cls=""):
    """Knopf „Übersetzen · Translate“ mit aufklappender Sprachliste im Stil des Handy-Menüs."""
    zeilen = "".join(
        f'<li><a href="sprachen.html#{c}" data-sprache="{c}" lang="{c}" dir="{SPRACHEN[c]["dir"]}" hreflang="{c}">'
        f'<span class="ue-n">{SPRACHEN[c]["knopf"]}</span><span class="ue-dt" lang="de" dir="ltr">{SPRACHEN[c]["dt"]}</span></a></li>' for c in FREMD)
    return (f'<div class="ue-menue {cls}"><button class="ue-knopf js-ue" type="button" aria-expanded="false" aria-controls="{mid}" translate="no">'
            f'{icon("globe", 20)}<span>Übersetzen · <span lang="en">Translate</span></span></button>'
            f'<ul class="ue-liste" id="{mid}" hidden translate="no">{zeilen}</ul></div>')


def sprachen_seite(icon, krank_mail, platz_mail, site):
    """sprachen.html: Kurzinfos in allen Fremdsprachen; die Sprache kommt aus der Adresse (#tr) oder der Handy-Sprache."""
    teile = "".join(
        f'<div class="lsp-sprache" id="{c}" data-lsp="{c}" lang="{c}" dir="{SPRACHEN[c]["dir"]}">'
        + _bloecke(c, SPRACHEN[c], icon, krank_mail, platz_mail, site) + "</div>" for c in FREMD)
    return (f'<div class="lsp" data-fu-texte="{fuss_json()}"><div class="container lsp-in">'
            + '<div class="lsp-leiste">' + zurueck(icon) + f'<div class="lsp-wahl">{sprach_menue(icon, "ue-seite", "ue-auf-seite")}</div></div>'
            + teile + "</div></div>")

# Fußbereich auf der Sprachen-Seite übersetzen (main.js tauscht die Texte beim Sprachwechsel).
# Namen der Bereiche (Kinderkrippe …), Anschrift und Telefonnummer bleiben deutsch.
FU_KEYS = ["claim", "anschrift", "route", "route_apple", "route_google", "kontakt", "durchwahlen", "krank", "kurz",
           "seiten", "aktuelles", "downloads", "neu", "arbeiten", "hilfen", "leicht", "app", "bew_aus", "bew_an",
           "dunkel", "hell", "impressum", "datenschutz"]
FUSS = {
"de": ["Weil Qualität zählt!", "Anschrift", "Route öffnen", "Route mit Apple Karten", "Route mit Google Maps", "Kontakt",
       "Alle Durchwahlen", "Kind krankmelden", "kurz:", "Seiten", "Aktuelles", "Downloads", "Neu bei uns", "Arbeiten bei uns",
       "Hilfen", "Leichte Sprache", "Als App aufs Handy", "Bewegung aus", "Bewegung an", "Dunkelmodus", "Hellmodus", "Impressum", "Datenschutz"],
"en": ["Because quality matters!", "Address", "Open route", "Route with Apple Maps", "Route with Google Maps", "Contact",
       "All direct numbers", "Report your child sick", "short:", "Pages (in German)", "News", "Downloads", "New here", "Work with us",
       "Help", "Easy German", "Add as an app to your phone", "Motion off", "Motion on", "Dark mode", "Light mode", "Legal notice", "Privacy policy"],
"tr": ["Çünkü kalite önemlidir!", "Adres", "Yol tarifini aç", "Apple Haritalar ile yol tarifi", "Google Haritalar ile yol tarifi", "İletişim",
       "Tüm dahili numaralar", "Çocuğunuzun hastalığını bildirin", "kısa:", "Sayfalar (Almanca)", "Güncel", "İndirmeler", "Yeni gelenler", "Bizimle çalışın",
       "Yardım", "Kolay Almanca", "Uygulama olarak telefona ekle", "Hareketi kapat", "Hareketi aç", "Karanlık mod", "Aydınlık mod", "Künye", "Gizlilik"],
"ar": ["لأن الجودة مهمة!", "العنوان", "فتح الطريق", "الطريق عبر خرائط Apple", "الطريق عبر خرائط Google", "التواصل",
       "جميع الأرقام المباشرة", "الإبلاغ عن مرض الطفل", "مختصر:", "الصفحات (بالألمانية)", "الأخبار", "التنزيلات", "جديد لدينا", "اعمل معنا",
       "مساعدة", "الألمانية المبسطة", "أضف كتطبيق إلى الهاتف", "إيقاف الحركة", "تشغيل الحركة", "الوضع الداكن", "الوضع الفاتح", "بيانات الناشر", "حماية البيانات"],
"uk": ["Бо якість має значення!", "Адреса", "Відкрити маршрут", "Маршрут в Apple Картах", "Маршрут у Google Maps", "Контакти",
       "Усі внутрішні номери", "Повідомити про хворобу дитини", "коротко:", "Сторінки (німецькою)", "Новини", "Завантаження", "Новим батькам", "Робота у нас",
       "Допомога", "Проста німецька", "Додати як застосунок на телефон", "Вимкнути анімацію", "Увімкнути анімацію", "Темний режим", "Світлий режим", "Вихідні дані", "Захист даних"],
"ru": ["Потому что качество важно!", "Адрес", "Открыть маршрут", "Маршрут в Apple Картах", "Маршрут в Google Maps", "Контакты",
       "Все внутренние номера", "Сообщить о болезни ребёнка", "кратко:", "Страницы (на немецком)", "Новости", "Загрузки", "Новым родителям", "Работа у нас",
       "Помощь", "Простой немецкий", "Добавить как приложение на телефон", "Выключить анимацию", "Включить анимацию", "Тёмный режим", "Светлый режим", "Выходные данные", "Защита данных"],
"ro": ["Pentru că calitatea contează!", "Adresă", "Deschide traseul", "Traseu cu Apple Maps", "Traseu cu Google Maps", "Contact",
       "Toate numerele interioare", "Anunțați boala copilului", "scurt:", "Pagini (în germană)", "Noutăți", "Descărcări", "Nou la noi", "Lucrați la noi",
       "Ajutor", "Germană ușoară", "Adaugă ca aplicație pe telefon", "Oprește animațiile", "Pornește animațiile", "Mod întunecat", "Mod luminos", "Date legale", "Protecția datelor"],
"pl": ["Bo jakość się liczy!", "Adres", "Otwórz trasę", "Trasa w Apple Mapy", "Trasa w Mapach Google", "Kontakt",
       "Wszystkie numery wewnętrzne", "Zgłoś chorobę dziecka", "krótko:", "Strony (po niemiecku)", "Aktualności", "Do pobrania", "Nowi u nas", "Praca u nas",
       "Pomoc", "Prosty niemiecki", "Dodaj jako aplikację na telefon", "Wyłącz animacje", "Włącz animacje", "Tryb ciemny", "Tryb jasny", "Nota prawna", "Ochrona danych"],
"fa": ["چون کیفیت مهم است!", "نشانی", "باز کردن مسیر", "مسیر با نقشه‌های Apple", "مسیر با نقشه‌های Google", "تماس",
       "همه شماره‌های داخلی", "اعلام بیماری کودک", "کوتاه:", "صفحه‌ها (به آلمانی)", "اخبار", "دانلودها", "تازه‌واردها", "کار با ما",
       "راهنما", "آلمانی ساده", "افزودن به‌عنوان برنامه روی گوشی", "خاموش کردن حرکت", "روشن کردن حرکت", "حالت تیره", "حالت روشن", "اطلاعات حقوقی", "حریم خصوصی"],
}
for _c, _l in FUSS.items():
    assert len(_l) == len(FU_KEYS), _c
    if _c != "de": assert _c in SPRACHEN, _c

def fuss_json():
    import json, html
    d = {c: {**dict(zip(FU_KEYS, l)), "dir": SPRACHEN[c]["dir"]} for c, l in FUSS.items()}
    return html.escape(json.dumps(d, ensure_ascii=False, separators=(",", ":")), quote=True)
