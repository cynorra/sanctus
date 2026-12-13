# App Store texts. Run to check Apple's length limits.
LISTING = {
    "en-US": {
        "name": "Sanctus: Daily Prayer & Rosary",
        "subtitle": "Saints, novenas & prayer hours",
        "keywords": "christian,catholic,orthodox,protestant,anglican,liturgy,jesus,psalm,devotional,calendar,angelus",
        "promo": "Pray daily: Rosary, canonical hour reminders, saint of the day and the liturgical calendar.",
        "description": """Sanctus is a daily prayer companion for Christians. Pray the Holy Rosary with a bead tracker, keep the canonical hours with gentle reminders, and meet the saint of the day. Choose your tradition (Catholic, Orthodox, Protestant, Anglican or general) and Sanctus shapes your prayers, saints and liturgical calendar to match.

DAILY PRAYER LIBRARY
200+ Christian prayers for morning, evening, Mass and devotion, including Psalms and Scripture passages, litanies, novenas, Lectio Divina guides, the Angelus and the Jesus Prayer. Search, save favorites, listen aloud and share.

HOLY ROSARY AND JESUS PRAYER
Pray the Joyful, Sorrowful, Glorious and Luminous mysteries bead by bead. Orthodox users get a Jesus Prayer counter.

PRAYER HOUR REMINDERS
Set reminders for Lauds, Terce, Sext, None, Vespers and Compline, each at the time you choose.

SAINTS
Browse 1,000+ saints with feast days and patronages, and discover the saint of the day.

LITURGICAL CALENDAR
Follow Advent, Christmas, Lent, Easter and Ordinary Time, with solemnities and feasts, including Orthodox feasts.

SANCTUARY
A guided breathing space for anxious moments, a private prayer journal kept on your phone, and 7 and 9 day prayer plans.

The interface is available in 40 languages; prayer texts are mostly in English and Turkish. No account needed. The app is free and supported by ads.""",
    },
    "tr": {
        "name": "Sanctus: Dua, Rozario, Azizler",
        "subtitle": "Hristiyan duaları ve takvim",
        "keywords": "hristiyan,katolik,ortodoks,protestan,anglikan,incil,isa,meryem,mezmur,novena,litürji,tespih",
        "promo": "Her gün dua: Rozario, dua saati hatırlatıcıları, günün azizi ve litürjik takvim.",
        "description": """Sanctus, Hristiyanlar için günlük dua arkadaşıdır. Rozario duasını boncuk sayacıyla edin, dua saatlerini nazik hatırlatıcılarla takip edin ve günün azizini tanıyın. Geleneğinizi seçin (Katolik, Ortodoks, Protestan, Anglikan veya genel); Sanctus dualarınızı, azizlerinizi ve litürjik takviminizi buna göre düzenler.

GÜNLÜK DUA KÜTÜPHANESİ
Sabah, akşam, ayin ve adanma için 200'den fazla Hristiyan duası: Mezmurlar ve Kutsal Yazı bölümleri, litaniler, novenalar, Lectio Divina rehberleri, Angelus ve İsa Duası. Arayın, favorilere ekleyin, sesli dinleyin, paylaşın.

ROZARİO VE İSA DUASI
Sevinç, Acı, Yüce ve Işık gizemlerini boncuk boncuk okuyun. Ortodoks kullanıcılar için İsa Duası sayacı vardır.

DUA SAATİ HATIRLATICILARI
Laudes, Terce, Sext, None, Vespers ve Compline için, saatini sizin seçtiğiniz hatırlatıcılar kurun.

AZİZLER
Yortu günleri ve koruyuculuklarıyla 900'den fazla aziz arasında gezinin, günün azizini keşfedin.

LİTÜRJİK TAKVİM
Advent, Noel, Büyük Perhiz, Paskalya ve Olağan Zaman'ı; yortuları ve bayramları, Ortodoks bayramları dahil takip edin.

SIĞINAK
Kaygılı anlar için yönlendirmeli nefes alanı, telefonunuzda kalan özel dua günlüğü ve 7 ve 9 günlük dua planları.

Arayüz 40 dilde kullanılabilir; dua metinleri ağırlıklı olarak Türkçe ve İngilizcedir. Hesap gerekmez. Uygulama ücretsizdir ve reklam içerir.""",
    },
}
LIMITS = {"name": 30, "subtitle": 30, "keywords": 100, "promo": 170, "description": 4000}

if __name__ == "__main__":
    for lang, texts in LISTING.items():
        for key, value in texts.items():
            print(lang, key, len(value), "OK" if len(value) <= LIMITS[key] else "TOO LONG")
