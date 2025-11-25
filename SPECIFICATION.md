# Studio LeFlow - Professional Audio Analysis Platform Specification

## 1. Uvod
Studio LeFlow je web-bazirana platforma za naprednu audio analizu namenjena profesionalnim muzičkim producentima i inženjerima zvuka. Platforma se fokusira na preciznu vizuelizaciju i metriku (DSP), bez upotrebe generativne AI tehnologije, pružajući korisniku potpunu kontrolu i uvid u tehničke aspekte audio signala.

---

## 2. Glavni Meni (Core Features)
Aplikacija je podeljena na 7 glavnih modula dostupnih putem navigacionog menija.

### 2.1 Spectrum Analyzer
Glavni alat za frekvencijsku analizu.
*   **Funkcionalnosti:**
    *   Real-time FFT (Fast Fourier Transform) prikaz (20Hz - 20kHz).
    *   **Peak Hold:** Zadržavanje najglasnijih tačaka na grafikonu.
    *   **Freeze:** Mogućnost zamrzavanja prikaza za detaljnu inspekciju.
    *   **Band Energy:** Vizuelni prikaz energije po oktavama.

### 2.2 Resonance Detector
Alat za identifikaciju problematičnih frekvencija.
*   **Funkcionalnosti:**
    *   Automatska detekcija frekvencijskih pikova koji prelaze definisani prag (threshold).
    *   **Q-factor analiza:** Prikaz širine rezonantnog pika.
    *   Vizuelno označavanje (crveni markeri) na spektru gde se nalaze "zviždanja" ili "mulj".

### 2.3 Tonal Balance
Alat za proveru balansa miksa u odnosu na standarde industrije.
*   **Funkcionalnosti:**
    *   Podela na Low (Bass), Low-Mid, High-Mid, High opsege.
    *   **Heatmap prikaz:** Istorija intenziteta po opsezima kroz vreme.
    *   **Reference Curves:** Mogućnost učitavanja ciljnih krivi (npr. "Modern Pop", "Techno", "Hip Hop") i poređenje signala u realnom vremenu.

### 2.4 LUFS / Loudness Meter
Alat za merenje glasnoće prema broadcast standardima.
*   **Metrike:**
    *   **Integrated LUFS:** Prosečna glasnoća celog materijala.
    *   **Short-Term LUFS:** Glasnoća u prozorima od 3 sekunde.
    *   **True Peak:** Detekcija digitalnih pikova (dBTP).
    *   **Crest Factor:** Razlika između peak i RMS vrednosti (dinamički opseg).

### 2.5 Stereo & Phase Panel
Alat za analizu stereo slike i fazne korelacije.
*   **Vizuelizacija:**
    *   **Vectorscope:** Goniometar za prikaz stereo širine (Lissajous figure).
    *   **Phase Correlation Meter:** Skala od -1 (anti-faza) do +1 (mono).
    *   **Mid/Side Balance:** Odnos srednjeg i bočnog signala.

### 2.6 Transient & Punch Meter
Alat za analizu dinamike udaraca (bubnjevi, perkusije).
*   **Funkcionalnosti:**
    *   **Transient Power:** Merenje inicijalnog ataka signala.
    *   **Punch Index:** Numerička vrednost udarnosti miksa.
    *   **Over-compression Indikator:** Upozorenje ako su tranzijenti previše "spljošteni".

### 2.7 Track Compare
A/B testiranje.
*   **Funkcionalnosti:**
    *   Učitavanje dva audio fajla (Target vs Reference).
    *   Uporedni prikaz LUFS-a, Tonalnog balansa i Stereo širine.

---

## 3. Settings (Podešavanja)

### A. Audio Settings
Konfiguracija DSP endžina.
*   **FFT Rezolucija:** Izbor preciznosti (2048, 4096, 8192 points).
*   **Refresh Speed:** Brzina osvežavanja (Fast 60fps, Medium 30fps, Slow 15fps).
*   **Scale:** Logaritamski ili Linearni prikaz frekvencija.
*   **Windowing Function:** Hann, Blackman, Rectangular.
*   **LUFS Standard:** EBU R128 (Europe) ili ITU-R BS.1770 (International).

### B. Display Settings
Izgled aplikacije.
*   **Theme:** Dark Mode / Light Mode.
*   **Spectrum Theme:** Color (Gradijent), Heatmap (Termalni prikaz), Classic (Zelena linija).
*   **Grid:** Toggle za uključivanje/isključivanje mrežnih linija.
*   **Default View:** Mono ili Stereo inicijalni prikaz.

### C. Export Settings
Izvoz podataka.
*   **Format:** PDF Izveštaj (detaljna analiza).
*   **Screenshot Mode:** Opcija za brzo slikanje (PNG) samo grafikona (Spectrum/Stereo/LUFS).
*   **Resolution:** Podešavanje kvaliteta izvoza.

### D. User Settings
Profil korisnika.
*   **Avatar:** Upload slike.
*   **Display Name:** Ime studija ili producenta.
*   **Email:** Read-only polje.
*   **Password:** Forma za promenu lozinke.

### E. System Settings (Admin Only)
Sistemska kontrola.
*   **Advanced Metrics:** Enable/Disable eksperimentalnih metrika.
*   **Max File Size:** Ograničenje veličine upload-a.
*   **File Retention:** Koliko dugo se čuvaju analizirani fajlovi na serveru.

---

## 4. Access Control (Sistem Pristupa)
Aplikacija koristi "Closed-Garden" pristup.

### 4.1 Logika Pristupa
*   Podrazumevano, registrovani korisnik ima status **"Viewer"** (može da vidi Dashboard ali ne može da koristi alate).
*   Kada korisnik pokuša da pristupi alatu (npr. Spectrum Analyzer), sistem proverava flag `audio_tool_access`.
*   Ako je `audio_tool_access = false` -> Prikazuje se "Lock Screen" sa porukom: *"Ovaj alat je dostupan samo korisnicima sa premium pristupom."*

### 4.2 Admin Mogućnosti
Admin panel omogućava upravljanje pristupom:
*   **Enable Access:** Checkbox za ručno davanje pristupa korisniku.
*   **Duration:**
    *   30 Dana (automatski se oduzima nakon isteka).
    *   Lifetime (trajni pristup).
*   **Expiration Tracking:** Sistem automatski proverava datum isteka i menja status u `disabled`.
