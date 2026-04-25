// ============================================================
// questions.js - Cele 15 Situații de Securitate Cibernetică
// ============================================================
// Fiecare întrebare are 3 răspunsuri: greșit, parțial, corect
// Pozițiile sunt AMESTECATE (corect nu e mereu la aceeași direcție)
// Dificultate: medie - situații reale, plauzibile

const QUESTIONS = [

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 1 - Phishing prin email
  // Corect: DREAPTA
  // ──────────────────────────────────────────────
  {
    id: 1,
    situation: "Primești un email de la un prieten care îți cere urgent parola de Facebook pentru că \"și-a pierdut telefonul\".",
    category: "Phishing",
    icon: "📧",
    answers: {
      left: {
        text: "Trimiți parola imediat, e prietenul tău de încredere.",
        type: "wrong",        // wrong = Game Over
        points: 0,
        feedback: "GREȘIT! Niciodată nu trimiți parola nimănui, nici prietenilor! Contul prietenului a fost probabil spart, iar acum un atacator îți cere datele tale."
      },
      forward: {
        text: "Ignori emailul și nu răspunzi deloc.",
        type: "partial",      // partial = continuă cu puncte mai puține
        points: 5,
        feedback: "PARȚIAL CORECT! Bine că nu ai trimis parola, dar prietenul tău ar putea fi în pericol. E mai bine să îl contactezi prin alt mijloc pentru a verifica situația."
      },
      right: {
        text: "Suni prietenul pe telefon sau îi scrii pe alt canal pentru a verifica.",
        type: "correct",      // correct = continuă cu puncte mari + posibil shield
        points: 15,
        shield: true,         // Acest răspuns poate oferi un scut
        feedback: "CORECT! Excelent! Verificarea prin alt canal de comunicare este metoda corectă. Dacă prietenul confirmă că nu a trimis emailul, contul lui a fost compromis. Raportează emailul ca phishing!"
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 2 - Parole slabe
  // Corect: STÂNGA
  // ──────────────────────────────────────────────
  {
    id: 2,
    situation: "Trebuie să îți creezi o nouă parolă pentru contul bancar online. Care variantă alegi?",
    category: "Parole",
    icon: "🔐",
    answers: {
      left: {
        text: "Tr0ub4dor&3_Secure#Bank2024 (frază cu simboluri)",
        type: "correct",
        points: 15,
        shield: false,
        feedback: "CORECT! O parolă puternică are: lungime (minim 12 caractere), litere mari și mici, cifre și simboluri. Frazele de trecere sunt și mai sigure și mai ușor de reținut!"
      },
      forward: {
        text: "data_nasterii123 (data ta de naștere + cifre)",
        type: "partial",
        points: 5,
        feedback: "PARȚIAL CORECT! Adăugarea cifrelor ajută puțin, dar data nașterii este informație publică ușor de ghicit. Atacatorii încearcă întotdeauna date personale cunoscute."
      },
      right: {
        text: "parola123 (simplu și ușor de reținut)",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! 'parola123' este una dintre cele mai comune parole din lume! Hackerii o încearcă primii. O parolă slabă poate fi spartă în secunde cu atacuri de tip brute-force."
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 3 - Wi-Fi public
  // Corect: DREAPTA
  // ──────────────────────────────────────────────
  {
    id: 3,
    situation: "Ești la cafenea și vrei să verifici soldul contului bancar. Rețeaua Wi-Fi publică \"CafeNet_Free\" este disponibilă.",
    category: "Rețele",
    icon: "📶",
    answers: {
      left: {
        text: "Te conectezi la Wi-Fi public și accesezi banca imediat.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Rețelele Wi-Fi publice sunt nesecurizate! Un atacator din aceeași rețea poate intercepta traficul tău (atac Man-in-the-Middle) și îți poate fura datele bancare."
      },
      forward: {
        text: "Te conectezi la Wi-Fi public și folosești VPN înainte de a accesa banca.",
        type: "partial",
        points: 8,
        feedback: "PARȚIAL CORECT! VPN-ul criptează traficul, ceea ce ajută mult. Totuși, varianta ideală este să folosești datele mobile proprii pentru operațiuni bancare - sunt mai sigure."
      },
      right: {
        text: "Dezactivezi Wi-Fi-ul și folosești datele mobile (4G/5G) pentru a accesa banca.",
        type: "correct",
        points: 15,
        shield: true,
        feedback: "CORECT! Rețelele mobile sunt mult mai sigure decât Wi-Fi public. Pentru operațiuni bancare sau date sensibile, folosește întotdeauna conexiunea mobilă sau o rețea de încredere cu parolă."
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 4 - Update software
  // Corect: STÂNGA
  // ──────────────────────────────────────────────
  {
    id: 4,
    situation: "Calculatorul tău afișează o notificare: 'Actualizare de securitate critică disponibilă pentru sistemul de operare'. Ce faci?",
    category: "Actualizări",
    icon: "🔄",
    answers: {
      left: {
        text: "Instalezi actualizarea imediat (sau programezi pentru noaptea)",
        type: "correct",
        points: 15,
        shield: false,
        feedback: "CORECT! Actualizările de securitate patch-uiesc vulnerabilități cunoscute. Hackerii exploatează activ sistemele neactualizate. Instalează mereu actualizările de securitate prompt!"
      },
      forward: {
        text: "Amâni actualizarea cu 'Reamintește-mi mâine' timp de câteva săptămâni.",
        type: "partial",
        points: 5,
        feedback: "PARȚIAL CORECT! Cel puțin nu ai dezactivat actualizările complet. Dar fiecare zi de întârziere lasă sistemul vulnerabil. Actualizările critice trebuie instalate rapid!"
      },
      right: {
        text: "Dezactivezi notificările de actualizare, sunt enervante.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Dezactivarea actualizărilor este extrem de periculoasă! Vulnerabilitățile software sunt publice și hackerii le exploatează masiv pe sistemele neactualizate. WannaCry, de exemplu, a afectat milioane de calculatoare neactualizate."
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 5 - Link suspect
  // Corect: DREAPTA
  // ──────────────────────────────────────────────
  {
    id: 5,
    situation: "Primești pe WhatsApp un mesaj de la un număr necunoscut: 'Ai câștigat un iPhone! Apasă ACUM: http://prm0.ro/castig-iphone-gratis'",
    category: "Link-uri Periculoase",
    icon: "🔗",
    answers: {
      left: {
        text: "Apeși link-ul, poate chiar ai câștigat ceva!",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Acesta este un atac de tip phishing! Link-ul poate instala malware pe telefon sau te poate duce pe o pagină falsă care îți fură datele. Dacă sună prea bine ca să fie adevărat, probabil nu este!"
      },
      forward: {
        text: "Forwardezi mesajul prietenilor să vadă și ei oferta.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Distribuind mesajul, răspândești atacul la mai multe persoane! Niciodată nu redistribui mesaje suspecte. Ești complice la atacul cibernetic fără să vrei."
      },
      right: {
        text: "Blochezi numărul și raportezi mesajul ca spam/phishing.",
        type: "correct",
        points: 15,
        shield: false,
        feedback: "CORECT! Bravo! Niciodată nu accesa link-uri din mesaje nesolicitate. Verifică URL-urile cu atenție (domenii false, greșeli de scriere). Raportează și blochează astfel de mesaje!"
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 6 - Autentificare în doi pași
  // Corect: STÂNGA
  // ──────────────────────────────────────────────
  {
    id: 6,
    situation: "Un site îți oferă opțiunea de a activa autentificarea în doi pași (2FA) pentru contul tău. Este un pas în plus la fiecare autentificare.",
    category: "Autentificare",
    icon: "🔑",
    answers: {
      left: {
        text: "Activezi 2FA, merită inconvenientul pentru securitate suplimentară.",
        type: "correct",
        points: 15,
        shield: true,
        feedback: "CORECT! 2FA adaugă un strat de securitate esențial. Chiar dacă cineva îți fură parola, fără accesul la telefonul tău, nu poate intra în cont. Activează 2FA oriunde este disponibil!"
      },
      forward: {
        text: "Lași opțiunea dezactivată, parola ta e suficient de bună.",
        type: "partial",
        points: 3,
        feedback: "PARȚIAL CORECT... Parolele pot fi compromise prin breșe de securitate fără vina ta. 2FA te protejează și în aceste cazuri. O parolă singură nu mai este suficientă în 2024."
      },
      right: {
        text: "Dezactivezi opțiunea și schimbi parola cu ceva mai simplu pentru comoditate.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Aceasta este cea mai periculoasă abordare posibilă! Reduci securitatea de două ori: nu ai 2FA ȘI ai parolă slabă. Comoditatea nu trebuie să bată securitatea pentru conturile importante."
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 7 - Malware / Antivirus
  // Corect: DREAPTA
  // ──────────────────────────────────────────────
  {
    id: 7,
    situation: "Calculatorul tău a devenit brusc lent, apar reclame ciudate și browserul te redirecționează automat spre site-uri necunoscute.",
    category: "Malware",
    icon: "🦠",
    answers: {
      left: {
        text: "Ignori problemele, poate trec singure.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Simptomele descrise sunt semne clare de infecție cu malware sau adware! Ignorând problema, malware-ul poate fura date, cripta fișiere (ransomware) sau folosi calculatorul pentru atacuri. Acționează imediat!"
      },
      forward: {
        text: "Dezinstalezi browserul și îl reinstalezi.",
        type: "partial",
        points: 5,
        feedback: "PARȚIAL CORECT! Reinstalarea browserului poate ajuta cu redirecționările, dar malware-ul poate fi instalat la nivel de sistem. Trebuie scanat întreg sistemul, nu doar browserul."
      },
      right: {
        text: "Rulezi un scan antivirus complet și apoi verifici programele instalate recent.",
        type: "correct",
        points: 15,
        shield: false,
        feedback: "CORECT! Abordare corectă! Rulează antivirus actualizat, verifică extensiile browserului, dezinstalează programe necunoscute și schimbă parolele importante după curățare. Consideră un reset de sistem dacă infecția persistă."
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 8 - Backup date
  // Corect: STÂNGA
  // ──────────────────────────────────────────────
  {
    id: 8,
    situation: "Primești un email: 'Toate fișierele tale au fost criptate. Plătește 500€ în Bitcoin în 48 ore sau pierzi totul.' - Ransomware Attack!",
    category: "Ransomware",
    icon: "💰",
    answers: {
      left: {
        text: "Dacă ai backup recent, restaurezi din backup și nu plătești.",
        type: "correct",
        points: 15,
        shield: true,
        feedback: "CORECT! Backup-urile regulate sunt cea mai bună protecție împotriva ransomware! Dacă ai backup offline/cloud, poți restaura fișierele fără să plătești criminalilor. Regula 3-2-1: 3 copii, 2 medii diferite, 1 offline."
      },
      forward: {
        text: "Plătești răscumpărarea pentru că ai documente importante.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Plătind îi încurajezi pe atacatori și finanțezi criminalitatea. Mai mult, nu există garanția că primești înapoi accesul la fișiere - mulți nu primesc nimic după plată. Raportează la CERT-RO!"
      },
      right: {
        text: "Formatezi calculatorul imediat și îl reinstalezi de la zero.",
        type: "partial",
        points: 5,
        feedback: "PARȚIAL CORECT! Reinstalarea sistemului elimină ransomware-ul, dar pierzi toate fișierele criptate! Înainte de ștergere, încearcă tool-uri de decriptare gratuite (NoMoreRansom.org) sau contactează un specialist."
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 9 - Social Engineering
  // Corect: DREAPTA
  // ──────────────────────────────────────────────
  {
    id: 9,
    situation: "Te sună cineva care spune că este de la IT-ul companiei și că trebuie să îi dai parola temporar pentru a-ți 'repara' un cont.",
    category: "Inginerie Socială",
    icon: "📞",
    answers: {
      left: {
        text: "Dai parola, pare urgent și omul sună oficial.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Acesta este un atac clasic de 'vishing' (voice phishing / inginerie socială)! Personalul IT legitim NICIODATĂ nu cere parola ta. Ei pot reseta parola sau accesa sistemele fără parola ta."
      },
      forward: {
        text: "Ceri să îți trimită cererea prin email oficial și aștepți.",
        type: "partial",
        points: 8,
        feedback: "PARȚIAL CORECT! Bine că nu ai dat parola imediat! Totuși, chiar și email-ul poate fi fals. Cel mai bine este să verifici direct cu departamentul IT prin canalele oficiale cunoscute de tine."
      },
      right: {
        text: "Refuzi și suni tu departamentul IT la numărul oficial din intranet.",
        type: "correct",
        points: 15,
        shield: false,
        feedback: "CORECT! Verificarea independentă prin canale cunoscute este abordarea corectă. Nu folosi niciodată numerele de telefon date de 'atacator'. Parola ta este PERSONALĂ - niciun angajat IT legitim nu o cere!"
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 10 - Permisiuni aplicații
  // Corect: STÂNGA
  // ──────────────────────────────────────────────
  {
    id: 10,
    situation: "Descarci o aplicație de lanternă de pe telefon. Aceasta cere permisiuni: cameră, microfon, contacte, locație și acces la SMS-uri.",
    category: "Permisiuni",
    icon: "📱",
    answers: {
      left: {
        text: "Refuzi instalarea sau găsești o altă aplicație care cere mai puține permisiuni.",
        type: "correct",
        points: 15,
        shield: false,
        feedback: "CORECT! Principiul 'minimum privilege' - o aplicație trebuie să ceară DOAR permisiunile necesare funcționării. O lanternă are nevoie ZERO de contacte, microfon sau SMS. Aceste permisiuni excesive indică spyware!"
      },
      forward: {
        text: "Acorzi toate permisiunile, vrei să funcționeze bine.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Acordând permisiuni excesive, ai dat aplicației acces total la datele private! O lanternă nu are nevoie de nimic altceva decât accesul la LED. Probabil era spyware sau adware."
      },
      right: {
        text: "Acorzi doar permisiunea pentru cameră (pentru LED) și refuzi restul.",
        type: "partial",
        points: 8,
        feedback: "PARȚIAL CORECT! Bine că ai refuzat unele permisiuni! Totuși, dacă o aplicație cere atât de multe permisiuni nejustificate, este un semnal de alarmă - mai bine dezinstalezi și cauți o alternativă."
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 11 - Email spoofing / CEO Fraud
  // Corect: DREAPTA
  // ──────────────────────────────────────────────
  {
    id: 11,
    situation: "Primești email de la 'director@compania-ta.ro' care îți cere să faci urgent un transfer bancar de 5000€ și să nu spui nimănui 'din motive de confidențialitate'.",
    category: "CEO Fraud",
    icon: "💼",
    answers: {
      left: {
        text: "Faci transferul imediat, directorul știe cel mai bine.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Acesta este un atac 'CEO Fraud' sau 'Business Email Compromise'! Email-ul este falsificat. Urgența + secretul sunt tactici de manipulare. Organizațiile pierd miliarde anual astfel. Verifică MEREU prin telefon direct!"
      },
      forward: {
        text: "Trimiți un email la aceeași adresă pentru confirmare.",
        type: "partial",
        points: 3,
        feedback: "PARȚIAL CORECT! Cel puțin ceri confirmare! Dar dacă adresa e falsă/compromisă, atacatorul poate răspunde 'confirmând'. Trebuie să verifici prin telefon la numărul cunoscut de tine, nu la unul din email!"
      },
      right: {
        text: "Ignori emailul și suni directorul la numărul personal cunoscut pentru verificare.",
        type: "correct",
        points: 15,
        shield: true,
        feedback: "CORECT! Excelent! Niciodată nu face transferuri bancare bazate DOAR pe email, mai ales cu urgență și secretizare. Semnalele de alertă: urgență exagerată, secret, adresă email ușor diferită, sumă mare. Verifică MEREU verbal!"
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 12 - Date personale pe rețele sociale
  // Corect: STÂNGA
  // ──────────────────────────────────────────────
  {
    id: 12,
    situation: "Ești în vacanță și vrei să postezi pe Instagram poze frumoase cu locația exactă și să anunți că ești plecat 2 săptămâni.",
    category: "Date Personale",
    icon: "📸",
    answers: {
      left: {
        text: "Postezi pozele DUPĂ întoarcerea acasă, fără locație exactă.",
        type: "correct",
        points: 15,
        shield: false,
        feedback: "CORECT! Postarea în timp real că ești plecat anunță hoții că locuința e goală! Fără locație exactă protejezi și împotriva urmăririi. Setează profilul pe privat și postează amintirile după ce te-ai întors acasă."
      },
      forward: {
        text: "Postezi cu locație aproximativă (doar orașul) și nu menționezi că ești plecat.",
        type: "partial",
        points: 8,
        feedback: "PARȚIAL CORECT! Bine că ai omis că ești plecat! Totuși, postarea în timp real cu locație poate fi riscantă. Hoții sofisticați deduc din poze că ești departe de casă. Cel mai sigur: postează după întoarcere."
      },
      right: {
        text: "Postezi totul live cu locație exactă, vrei să dai jind prietenilor.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Combinația 'locație exactă + plecat 2 săptămâni' este o invitație directă pentru hoți! Rețelele sociale sunt publice - nu știi cine vede informațiile. OSINT (Open Source Intelligence) permite colectarea unor astfel de date."
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 13 - USB / dispozitive externe
  // Corect: DREAPTA
  // ──────────────────────────────────────────────
  {
    id: 13,
    situation: "Găsești un stick USB în parcarea companiei cu eticheta 'Salarii Q4 - CONFIDENȚIAL'. Ce faci?",
    category: "Dispozitive Externe",
    icon: "💾",
    answers: {
      left: {
        text: "Îl bagi în calculator să vezi conținutul, pare important.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Acesta este un atac 'USB Drop'! Atacatorii lasă intenționat stick-uri infectate în locuri publice, bazându-se pe curiozitate. La conectare, malware-ul se instalează automat (autorun). NICIODATĂ nu conecta USB-uri găsite!"
      },
      forward: {
        text: "Îl iei acasă și îl bagi în laptop-ul personal, nu în cel de serviciu.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Malware-ul infectează orice calculator la care conectezi stick-ul! Separarea 'serviciu/personal' nu te protejează. Atacatorul poate atinge ambele rețele sau îți poate compromite datele personale."
      },
      right: {
        text: "Îl predai departamentului IT sau securității fără să îl conectezi.",
        type: "correct",
        points: 15,
        shield: false,
        feedback: "CORECT! Bravo! Predarea fără conectare este singura abordare sigură. Departamentul IT poate analiza stick-ul în mediu izolat (sandbox). Această tactică (USB Drop) a infectat chiar rețele militare clasificate în trecut!"
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 14 - Reutilizarea parolelor
  // Corect: STÂNGA
  // ──────────────────────────────────────────────
  {
    id: 14,
    situation: "Ai aceeași parolă la email, Facebook și internet banking de 5 ani. Afli că un site mic pe care îl folosești a avut o breșă de securitate.",
    category: "Managementul Parolelor",
    icon: "🗝️",
    answers: {
      left: {
        text: "Schimbi imediat parolele la email, bancă și rețele sociale cu parole DIFERITE.",
        type: "correct",
        points: 15,
        shield: true,
        feedback: "CORECT! Reutilizarea parolelor = 'Credential Stuffing' risk! Dacă o parolă e compromisă, toate conturile sunt în pericol. Folosește un Password Manager (Bitwarden, KeePass) pentru parole unice și complexe la fiecare cont."
      },
      forward: {
        text: "Schimbi parola DOAR la site-ul spart.",
        type: "partial",
        points: 5,
        feedback: "PARȚIAL CORECT! Bine că ai reacționat, dar parola ta a fost deja expusă! Atacatorii încearcă automat parola furată la sute de alte site-uri (credential stuffing). Trebuie schimbate TOATE conturile cu aceeași parolă!"
      },
      right: {
        text: "Aștepți să vezi dacă ceva se întâmplă, poate nu contul tău a fost afectat.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Nu aștepta! Datele tale pot fi deja pe dark web sau vândute. Verifică imediat la haveibeenpwned.com dacă emailul tău a apărut în breșe. Schimbă parolele preventiv, nu reactiv!"
      }
    }
  },

  // ──────────────────────────────────────────────
  // ÎNTREBAREA 15 - FINALĂ - Incidentul de securitate
  // Corect: DREAPTA
  // ──────────────────────────────────────────────
  {
    id: 15,
    situation: "SCENARIUL FINAL: Observi că cineva a accesat contul tău de email în noaptea trecută din o locație din altă țară. Ce faci imediat?",
    category: "Răspuns la Incident",
    icon: "🚨",
    answers: {
      left: {
        text: "Schimbi parola emailului și gata.",
        type: "partial",
        points: 5,
        feedback: "PARȚIAL CORECT! Schimbarea parolei este primul pas, dar insuficient! Atacatorul poate fi setat cu reguli de redirecționare, parola poate fi stocată în alte locuri, și alte conturi pot fi compromise."
      },
      forward: {
        text: "Ignori, poate a fost o greșeală sau un VPN activ uitat.",
        type: "wrong",
        points: 0,
        feedback: "GREȘIT! Un acces neautorizat este un INCIDENT DE SECURITATE care trebuie tratat serios! Chiar dacă e o explicație innocentă, trebuie verificat. Ignorând, lași atacatorul activ în contul tău!"
      },
      right: {
        text: "Schimbi parola, activezi 2FA, verifici sesiunile active și regulile emailului, și schimbi parolele site-urilor importante.",
        type: "correct",
        points: 20,
        shield: false,
        feedback: "CORECT! Răspuns complet la incident! Pașii corecți: (1) Schimbă parola imediat, (2) Activează 2FA, (3) Deconectează toate sesiunile active, (4) Verifică setările emailului (redirecționări, filtre), (5) Schimbă parolele refolosite, (6) Verifică dacă ai date sensibile în email care au fost expuse. Felicitări, ai finalizat antrenamentul cyber!"
      }
    }
  }

];

// Exportăm array-ul de întrebări
// În frontend, va fi accesat ca: window.QUESTIONS sau importat
if (typeof module !== 'undefined' && module.exports) {
  // Mediu Node.js (dacă ar fi nevoie)
  module.exports = QUESTIONS;
} else {
  // Mediu browser - facem disponibil global
  window.QUESTIONS = QUESTIONS;
}