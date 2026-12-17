# What general AI chatbots can't do for Indian citizens with legal problems, and where Nyay Mitra fits

*Research date: 17 December 2026. Scope: ChatGPT, Gemini, Claude, Perplexity, Meta AI (WhatsApp), Copilot, and existing Indian legal-help services.*

**How to read this.** Every claim has a link. Labels:
- **[Primary]**: government site, court record or reporting of a court hearing, statute, peer-reviewed or arXiv paper, or company's own page.
- **[Secondary]**: reputable news or legal press summarising a primary source.
- **[Unverified]**: found in only one weak source, or sources conflict. Don't use it in public copy without checking.

**Honest framing first.** Two common assumptions are wrong in 2026:
1. **Cost is no longer a gap.** OpenAI made ChatGPT Go free for 12 months for Indian users from 4 Nov 2025 ([TechCrunch](https://techcrunch.com/2025/10/27/openai-offers-free-chatgpt-go-for-one-year-to-all-users-in-india/)) [Secondary], and Gemini and Meta AI are free.
2. **Reminders on their own are no longer a gap.** ChatGPT's "Scheduled tasks" now works on the Free and Go plans: one-time tasks, or recurring tasks at most once a day ([OpenAI Help](https://help.openai.com/en/articles/10291617-tasks-in-chatgpt)) [Primary].

So Nyay Mitra can't stand apart on "free" or "reminds you". It can stand apart on being correct about Indian law, being tied to Indian procedure and deadlines, and connecting people to the Indian legal-aid system. The rest of this report is built on that.

---

## (A) The top 10 gaps general LLMs leave

### 1. They make up law, and Indian courts are now penalising it
**Evidence**
- Stanford RegLab/HAI, *Large Legal Fictions* (Dahl, Magesh, Suzgun, Ho; *Journal of Legal Analysis*, 2024). Public LLMs hallucinate on verifiable questions about US federal cases **at least 58% of the time**. The HAI summary gives **69–88%** for GPT-3.5, PaLM 2 and Llama 2. The models also tend not to notice their own errors and go along with false assumptions in the user's question ([arXiv 2401.01301](https://arxiv.org/pdf/2401.01301); [Stanford HAI](https://hai.stanford.edu/news/hallucinating-law-legal-mistakes-large-language-models-are-pervasive)) [Primary].
- Even paid legal tools built on retrieval (RAG) still hallucinate. Lexis+ AI and Ask Practical Law AI were wrong on **more than 17%** of queries; Westlaw AI-Assisted Research hallucinated **more than 34%** of the time in the preprint (Magesh et al., *J. Empirical Legal Studies*, 2025) ([Stanford Law](https://law.stanford.edu/publications/hallucination-free-assessing-the-reliability-of-leading-ai-legal-research-tools/); [HAI](https://hai.stanford.edu/news/ai-trial-legal-models-hallucinate-1-out-6-or-more-benchmarking-queries)) [Primary]. **Takeaway: RAG alone is not enough. You also have to check every citation.**
- **Supreme Court of India, *Gummadi Usha Rani v. Sure Mallikarjuna Rao*** (SLP(C) 7575/2026). A Vijayawada trial court relied on four non-existent, AI-generated judgments. In its 27 Feb 2026 order the Supreme Court said a decision based on such judgments "is not an error in the decision making… It would be a misconduct". On 5 May 2026 it asked the Bar Council of India to set up an expert committee on AI use in courts ([LiveLaw](https://www.livelaw.in/top-stories/use-of-ai-generated-fake-judgments-supreme-court-urges-bci-to-form-expert-panel-to-examine-issue-533023)) [Secondary, reporting a court order].
- **Supreme Court, 17 Feb 2026** (CJI Surya Kant, Nagarathna J., Bagchi J.): "some lawyers have started using AI for drafting". Justice Nagarathna cited a non-existent case, "Mercy vs Mankind". The bench also flagged real cases quoted with passages that are not in them ([Bar & Bench](https://www.barandbench.com/amp/story/news/litigation/supreme-court-flags-alarming-trend-of-lawyers-using-ai-to-draft-petitions)) [Secondary].
- **Delhi High Court, *Greenopolis Welfare Association*** (Sept 2025). A petition cited "para 73" of a judgment that has only 27 paragraphs, plus a judgment that doesn't exist. It was dismissed as withdrawn, and the court called the AI use "impermissible" ([Bar & Bench](https://www.barandbench.com/news/litigation/delhi-high-court-allows-plea-to-be-withdrawn-after-petitioner-cites-fake-ai-generated-case-laws); [LiveLaw](https://www.livelaw.in/high-court/delhi-high-court/delhi-high-court-allows-withdrawal-of-plea-over-false-citation-of-case-laws-paragraphs-from-non-existing-judgment-305350)) [Secondary].
- **Kerala High Court policy** (19 July 2025). The first binding High Court policy on AI. It bars district judiciary from using AI to arrive at any finding, relief, order or judgment, and says to avoid unapproved cloud tools such as ChatGPT ([Bar & Bench](https://www.barandbench.com/news/in-a-first-kerala-high-court-issues-policy-for-use-of-ai-by-judges-says-no-ai-for-judgments)) [Secondary].
- Delhi HC, *Christian Louboutin v. The Shoe Boutique* (Aug 2023): ChatGPT responses "cannot be the basis of adjudication" ([LiveLaw, Phantom Precedents](https://www.livelaw.in/articles/phantom-precedents-ai-generated-case-law-indian-courts-526665)) [Secondary].

**What Nyay Mitra could do:** answer only from a verified corpus of Indian bare acts (India Code), with the section and source link shown on every claim. Never produce a case citation unless it was retrieved from a verified source. Say "I don't know, ask DLSA" when retrieval comes back weak.

### 2. They get the IPC → BNS/BNSS/BSA switch wrong, including the date-of-offence rule
**Evidence**
- The BNS, BNSS and BSA replaced the IPC, CrPC and Evidence Act from 1 July 2024. The switch has a trap. **BNS s.358(2)** keeps the IPC applying to acts committed before that date. **BNSS s.531(2)(a)** keeps the CrPC applying to investigations, trials and appeals pending on that date. So the correct law depends on **when the incident happened**, and High Courts have differed on the edge cases ([Bar & Bench column](https://www.barandbench.com/amp/story/columns/confusion-at-the-midnight-hour-can-the-ipc-and-the-bnss-co-exist); [SCC Online, Bombay HC](https://www.scconline.com/blog/post/2024/08/07/provisions-of-crpc-not-bnss-will-apply-to-pending-investigation-prior-to-1-7-2024-bomhc/)) [Secondary].
- **No peer-reviewed study found** that measures how often ChatGPT or Gemini cite IPC instead of BNS. **[Unverified]** One non-peer-reviewed GitHub project reports a closed-book LLM baseline of **10% (6/60)** on IPC→BNS citation accuracy, rising to 66.7% with retrieval and a verifier ([IPC2BNS-Verify](https://github.com/MS-406/IPC2BNS-Verify)). It doesn't name the model, so it is useful only as a direction, not a headline number.
- Most legal text a model saw in training uses IPC numbering (s.420, s.498A and so on). A model that doesn't ask the incident date can give the wrong code either way: BNS for a 2023 offence, or IPC for a 2025 one.

**What Nyay Mitra could do:** ask the incident date and state up front. Show both sections side by side (for example, "IPC 420 → BNS 318") and say which one applies, and why, from that date.

### 3. They assume the wrong country or state
**Evidence**
- Wang & Suresh (arXiv, May 2026). When forced to give a single answer, **74.5% of English-language responses assumed a US legal framework**. They recommend that tools ask for the user's location or state the scope of their answer ([arXiv 2606.00333](https://arxiv.org/abs/2606.00333)) [Primary]. *Caveat: only English and Mandarin were tested, not India.*
- Curran et al. (arXiv, Nov 2025): LLM legal hallucination rates are "significantly associated with place". Quality "is not evenly distributed across geography" ([arXiv 2511.06700](https://arxiv.org/abs/2511.06700)) [Primary].
- Within India, many answers depend on the state. Examples: legal-aid income ceilings are set by each state (Maharashtra: ₹3,00,000) ([Nyaaya](https://nyaaya.org/legal-explainer/eligibility-for-legal-aid/)) [Secondary]; RTI Online covers only central public authorities, and states have their own routes ([CIC](https://cic.gov.in/second-appeal-guidelines)) [Primary].

**What Nyay Mitra could do:** always capture state and district, keep data on state-specific rules, and never answer on a generic or US basis.

### 4. Their knowledge goes stale on fast-moving Indian procedure
**Evidence (things that changed recently and that a model's training data may have missed)**
- **Motor accident claims:** the 2019 amendment brought back a 6-month limit under MV Act s.166(3), in force from 1 Apr 2022. On **7 Nov 2025** the Supreme Court told tribunals and High Courts not to dismiss claims as time-barred while the challenge is pending ([Onmanorama](https://www.onmanorama.com/news/india/2025/11/07/supreme-court-bans-dismissal-of-road-accident-claims-on-time-bound-manner.html)) [Secondary].
- **Consumer filing:** **e-Jagriti** replaced e-Daakhil, OCMS and CONFONET from **1 Jan 2025** ([PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2157241)) [Primary]. A model that says "file on e-Daakhil" is out of date.
- **New government channels:** Nyaya Setu on WhatsApp (1 Jan 2026) and the Nyaya Setu AI chatbot (Mar 2026). See section B.
- **Data law:** the DPDP Rules were notified on 14 Nov 2025 and phase in over 18 months ([PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2190655)) [Primary].

**What Nyay Mitra could do:** keep a human-reviewed "law & procedure changes" log, and show a "last verified on" date on every procedure card.

### 5. They don't turn your case's dates into legal deadlines
General chatbots can set a generic reminder (see the framing note above). What they don't do is apply limitation rules to your facts.

**Common deadlines people miss**

| Matter | Rule | Source |
|---|---|---|
| Cheque bounce (NI Act s.138/142) | Demand notice within **30 days** of the bank memo → drawer has **15 days** to pay → complaint within **1 month** of that. Delhi HC: these are separate periods, not a single "45 days". s.142(1)(b) proviso lets the court excuse delay | [LiveLaw (Delhi HC)](https://www.livelaw.in/high-court/delhi-high-court/s138-ni-act-statutory-notice-period-to-lodge-cheque-bounce-complaint-is-15-days-not-45-days-delhi-high-court-302875) (check the statute text on indiacode.nic.in before putting it in the product) |
| Consumer complaint | **2 years** from the cause of action (CPA 2019 s.69); delay can be excused with a separate application | [Act text, s.69](https://www.advocatekhoj.com/library/bareacts/consumerprotection2019/69.php) |
| RTI | Reply in 30 days → first appeal within **30 days** → second appeal within **90 days** (s.19) | [CIC guidelines](https://cic.gov.in/second-appeal-guidelines) |
| e-FIR (BNSS s.173) | The informant must **sign within 3 days** or the complaint isn't taken on record as an FIR. A preliminary enquiry (offences punishable with 3 to under 7 years) must finish in **14 days** | [Vidhi](https://vidhilegalpolicy.in/?p=31862); [LiveLaw](https://www.livelaw.in/lawschool/articles/lalita-kumari-section1733-bnss-fir-registration-525575) |
| Legal aid application | Must be decided **within 7 days** (NALSA Regulations 2010, reg. 7(2)) | [PIB backgrounder, 9 Nov 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc2025118687401.pdf) |
| Cyber financial fraud | Call **1930** or report on cybercrime.gov.in immediately ("golden hour"). CFCFRMS has reportedly saved about ₹7,130 crore across 23 lakh cases | [DeshGujarat (reporting Centre)](https://deshgujarat.com/?p=269078) **[Secondary]** |
| Money recovery suit | **3 years** (Limitation Act, Art. 113 residuary; specific articles such as money lent may apply instead) | [Limitation Act text](https://www.pmc.bihar.gov.in/PTax/Documents/limitation-act-1963.pdf) |
| Motor accident claim | 6 months (s.166(3)), **but** dismissal on that ground is stayed by the SC (Nov 2025) | see Gap 4 |

**What Nyay Mitra could do:** add a deadline engine. The user enters event dates (cheque returned on…, bank memo received on…), and Nyay Mitra shows each deadline with its section, then reminds them by SMS, email or push.

### 6. They can explain Indian government portals but can't take you through them
**Evidence**
- The actual filing happens on government portals: eCourts (case status by CNR, next hearing date, "My Cases") ([eCourts app](https://apps.apple.com/in/app/id1260905816)), e-Jagriti (consumer), rtionline.gov.in (central bodies only), cybercrime.gov.in and 1930, and NALSA's online legal-aid application ([PIB backgrounder](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc2025118687401.pdf)) [Primary].
- These portals need OTPs, logins and sometimes Aadhaar. General chatbots can give generic steps, but nothing in their documented features covers India-portal-specific field mapping or tracking.
- **[Unverified]** We found **no public, documented eCourts API** for third parties. Commercial trackers (such as CaseSync) exist, but how they get data isn't documented. Check eCourts terms before building any automated lookup.

**What Nyay Mitra could do:** offer a "filing pack" per portal. Each pack gives a draft whose fields match the portal's form, a checklist of documents, and screenshots of each step. The user saves their CNR or complaint number, and Nyay Mitra tracks it as a case journal they keep up to date.

### 7. They don't connect you to free legal aid, though most Indians qualify for it
**Evidence**
- About **80% of Indians are eligible** for free legal aid under s.12 of the Legal Services Authorities Act. This is the India Justice Report estimate ([Bar & Bench on IJR 2019](https://www.barandbench.com/columns/india-justice-report-2019-15-million-out-of-1-billion-eligible-indians-provided-legal-aid-services)) [Secondary, widely repeated]. All **women and children** qualify regardless of income ([NALSA](https://nalsa.gov.in/services/legal-aid/who-is-entitled-to-free-legal-services)) [Primary].
- Uptake is small. **44.22 lakh people** got legal aid or advice from Legal Services Authorities over 2022-23 to 2024-25, about 15 lakh a year ([PIB, 9 Nov 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc2025118687401.pdf)) [Primary].
- The ground network is shrinking. Paralegal volunteers fell **38%** (69,290 in 2019 → 43,050 in 2024). Village legal-aid clinics fell from 14,000+ to **3,659**, about **one clinic per 163 villages** (India Justice Report 2025) ([The Wire](https://thewire.in/law/legal-aids-shrinking-footprint-38-drop-in-grassroots-volunteers-threatens-access-for-vulnerable)) [Secondary].
- OpenAI's usage policies (29 Oct 2025) list "tailored advice that requires a license, such as legal… advice, without appropriate involvement by a licensed professional" as a disallowed use ([OpenAI](https://openai.com/policies/usage-policies/revisions/2025-10-29/)) [Primary]. General chatbots therefore tend to stop at "consult a lawyer", which doesn't help someone who can't afford one.

**What Nyay Mitra could do:** add an s.12 eligibility checker, then (a) fill in the NALSA/SLSA legal-aid application, (b) show the user's own district DLSA with a verified phone number and address, and (c) give one-tap calls to Tele-Law **14454** and NALSA **15100**. That turns "consult a lawyer" into "here is your free lawyer, and here is how to ask for one".

### 8. They don't know which local office is yours
**Evidence**
- The right forum depends on place and amount. Consumer commissions: District up to ₹50 lakh, State ₹50 lakh–₹2 crore, National above ₹2 crore (Consumer Protection (Jurisdiction) Rules 2021) ([e-Jagriti guide](https://righttoinformation.wiki/how-to-file-consumer-forum-complaint-e-jagriti-dcdrc-india)) **[Secondary: confirm against the notification]**. Police station jurisdiction and the right DLSA depend on the district.
- General LLMs produce addresses and phone numbers from memory with no verification. This is the same failure mode as Gap 1.

**What Nyay Mitra could do:** a verified directory (police station, DLSA, district consumer commission, cyber cell, One Stop Centre) with source and last-verified date for each entry, built on the existing Nearby Help page.

### 9. They are weaker in Hindi and regional languages, and their users skew young, urban and literate
**Evidence**
- **BhashaBench-Legal** (BharatGen, 2025). Every model scored lower in Hindi than in English on Indian legal questions: GPT-4o **78.83% English vs 71.02% Hindi**; Qwen3-235B 80.15 vs 68.60; Gemma-2-27B 64.91 vs 51.83 ([arXiv 2510.25409](https://arxiv.org/html/2510.25409v2)) [Primary]. Gemini was not tested.
- **98%** of Indian internet users access content in Indic languages, and **1 in 5** use voice commands (IAMAI-Kantar 2024). Rural users are **57%** of India's ~958 million active internet users (IAMAI-Kantar 2025) ([Business Standard](https://business-standard.com/india-news/india-s-internet-users-to-exceed-900-mn-in-2025-driven-by-indic-languages-125011600835_1.html); [YourStory](https://yourstory.com/2026/01/indias-internet-user-base-crosses-950-million-2025-iamai-report)) [Secondary, reporting IAMAI].
- Digital skills are thin. Only **43.5%** of people aged 15+ can send email with an attachment (rural 36.9%) (NSO Comprehensive Modular Survey: Telecom 2025, as analysed by [Factly](https://factly.in/data-while-telephone-ownership-reaches-near-100-slow-improvement-in-other-abilities)) [Secondary].
- ChatGPT's Indian usage skews young: 18–24-year-olds send **nearly half** of messages ([OpenAI, "How India uses ChatGPT"](https://cdn.openai.com/signals/how-india-uses-chatgpt.pdf)) [Primary].
- About **250–350 million** Indians still use feature phones (analyst estimates, IDC) ([TechCrunch](https://techcrunch.com/?p=2806846)) **[Unverified: estimates differ]**. They can't run ChatGPT or Gemini apps at all.

**What Nyay Mitra could do:** voice in and voice out, Hindi first, a "simple words" mode, and a low-bandwidth build. Longer term: IVR or SMS for feature phones. The repo already has `useSpeechRecognition`.

### 10. They aren't confidential, and people disclose sensitive things
**Evidence**
- Sam Altman (July 2025): no legal privilege protects what users tell ChatGPT; "we could be required to produce that" in a lawsuit. A US court order (May 2025) also required OpenAI to keep chats, including deleted ones ([TechCrunch](https://techcrunch.com/2025/07/25/sam-altman-warns-theres-no-legal-confidentiality-when-using-chatgpt-as-a-therapist)) [Secondary].
- Legal queries often reveal domestic violence, crimes, or immigration and money trouble. The DPDP Rules 2025 now apply duties to data fiduciaries in phases ([PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2190655)) [Primary].
- Users of Nyaya Setu on WhatsApp have raised privacy concerns ([Outlook Money](https://www.outlookmoney.com/retirement/news/free-legal-aid-on-whatsapp-what-users-say-about-governments-legal-aid-chatbot-nyay-setu)) [Secondary].

**What Nyay Mitra could do:** a guest mode that needs no login, one-tap delete, minimal retention, and a plain-language data notice. *Honesty note: Nyay Mitra sends queries to Google's Gemini API, so it must disclose this and check Gemini API data-use terms before claiming chats are "private".*

---

## (B) Competitor landscape

| Product | Who / since | What it does | What it doesn't do (gaps) |
|---|---|---|---|
| **ChatGPT / Gemini / Claude / Perplexity / Copilot** | Private. Free in India in 2025–26 | General Q&A, drafting, voice, file reading, generic reminders | Hallucinated citations (Gap 1). No date-of-offence rule (2). US by default (3). Stale procedure (4). No legal-deadline engine (5). No India portal flows (6). No route to DLSA (7). Not confidential (10). **ChatGPT, Copilot and Perplexity left WhatsApp after Meta's ban on general-purpose bots on the Business API took effect on 15 Jan 2026** ([TechCrunch](https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform/)) |
| **Meta AI (WhatsApp)** | Meta. India was its largest Meta AI market in 2024 ([TechCrunch](https://techcrunch.com/2024/07/31/mark-zuckerberg-says-india-is-the-largest-market-for-meta-ai-usage)) | Built into WhatsApp (500M+ Indian users), Hindi support | Same accuracy gaps as general LLMs, no legal grounding, no legal-aid routing |
| **Tele-Law** (Dept. of Justice) | Since 2017, via CSCs, app, and helpline 14454 | Pre-litigation advice from panel lawyers by video or phone. **1.13 crore cases registered, 1.12 crore given advice (to 30 Jun 2025)**; 734 panel lawyers (Mar 2025) | Advice only, no follow-through. Very few lawyers for the volume. No drafting, no deadline tracking ([PIB](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc2025118687401.pdf); [RS answer](https://rsdebate.nic.in/bitstream/123456789/757486/1/PQ_267_13032025_U1707_p1151_p1152.pdf)) |
| **Nyaya Bandhu** (DoJ, pro bono) | App on Android and iOS | Matches s.12-eligible people with volunteer advocates. 8,614 advocates (Nov 2024) ([PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2081476)) | Small supply. Only 14,888 women registered by mid-2025 ([FPJ](https://www.freepressjournal.in/india/over-14800-women-registered-for-legal-help-via-nyaya-bandhu-app-till-june-30-centre-tells-rajya-sabha)). No self-help tools |
| **Nyaya Setu** (WhatsApp 72177 11814; AI chatbot) | DoJ WhatsApp from 1 Jan 2026. AI chatbot and mascot "Dishika" built by BHASHINI and unveiled Mar 2026 ([Digital India](https://www.digitalindia.gov.in/press_release/nyaya-setu-ai-chatbot-and-mascot-dishika-unveiled-at-disha-programme-bhashini-enables-real-time-multilingual-translation-during-vice-presidents-address/)) | Legal information in 22 languages, voice-first, gateway to Tele-Law | **The closest competitor.** Information only, not personalised. Launch-week bot errors ([Outlook Money](https://www.outlookmoney.com/retirement/news/free-legal-aid-on-whatsapp-what-users-say-about-governments-legal-aid-chatbot-nyay-setu)). No published accuracy evaluation ([IMPRI](https://www.impriindia.com/insights/policy-update/nyaya-setu-ai-powered-legal-assistance-chatbot-2026/)). No drafting, deadlines or case tracking found. **[Unverified: the relationship between the WhatsApp service and the BHASHINI chatbot is unclear]** |
| **NALSA: Legal Services app** + **15100** | NALSA/NIC, 2021 | Apply for legal aid, victim compensation or mediation; track the application; helpline ([App Store](https://apps.apple.com/in/app/id1592802734)) | Doesn't help users understand their problem or prepare documents. Basic app (v1.0.x). No AI |
| **eCourts Services app** | eCommittee SC / NIC | Case status by CNR, next hearing, "My Cases", cause lists | Status only. No plain-language explanation of what the next stage means or what to do. Assumes you already have a case |
| **e-Jagriti** | Dept. of Consumer Affairs, from 1 Jan 2025 | Online consumer complaints, all three tiers | Filing portal only. No help writing the complaint or choosing the forum |
| **Jugalbandi** | Microsoft + AI4Bharat + OpenNyAI, 2023 | Voice bot on WhatsApp for welfare schemes. Launched with 171 schemes in 10 languages ([Microsoft](https://news.microsoft.com/en-in/features/with-help-from-next-generation-ai-indian-villagers-gain-easier-access-to-government-services/)) | Schemes, not legal disputes. **[Unverified]** no status update found for 2025–26 |
| **Haqdarshak** | Social enterprise | Agent-assisted welfare scheme access. 6.68M citizens reached (2015–Nov 2024) ([Impact report](https://haqdarshak.com/annual_impact_analysis_2025)) | Welfare entitlements, not legal disputes or courts |
| **Lejit.ai** | Private, app launched Dec 2025 | Rights explainer, affidavits and drafts ([LatestLY/HT Syndication](https://www.latestly.com/agency-news/business-news-lejit-ai-launches-mobile-app-to-make-legal-assistance-accessible-for-common-people-7244788.html)) | **[Unverified]** pricing, accuracy, languages, legal-aid routing |
| **"Vidhik Sahayata"** | — | **Not found.** The closest match is DSLSA's *Vidhik Sewa* app (Delhi, COVID-era) ([LegallyIndia](https://www.legallyindia.com/topical/d/10736-nice-collaboration-delhi-state-legal-services-authority-dslsa-ties-up-with-yatra-to-launch-app-offering-covid-legal-help)) | — |

**Gaps no product fills (the opening for Nyay Mitra):**
1. **Date-aware and state-aware answers** (IPC vs BNS by incident date, state rules), with visible, verified citations.
2. A **deadline engine** that turns the user's own dates into statutory deadlines and reminders.
3. **One continuous path**: understand the problem → check s.12 eligibility → generate the draft or legal-aid application → hand off to the right district DLSA, Tele-Law or 15100 → keep a case journal afterwards. Government tools each cover one step: Tele-Law advises, NALSA takes applications, eCourts shows status, e-Jagriti files. **No one joins them up.**
4. **Ready-to-file outputs** (FIR or complaint text, RTI, consumer complaint, s.138 notice) that match each portal's fields.

---

## (C) Key numbers

| Metric | Figure | Date | Source |
|---|---|---|---|
| Indians eligible for free legal aid | ~80% | IJR estimate | [Bar & Bench (IJR 2019)](https://www.barandbench.com/columns/india-justice-report-2019-15-million-out-of-1-billion-eligible-indians-provided-legal-aid-services) |
| People given legal aid or advice by LSAs | 44.22 lakh (3 years) | 2022-23 to 2024-25 | [PIB](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc2025118687401.pdf) |
| Paralegal volunteers | 69,290 → 43,050 (−38%) | 2019 → 2024 | [The Wire (IJR 2025)](https://thewire.in/law/legal-aids-shrinking-footprint-38-drop-in-grassroots-volunteers-threatens-access-for-vulnerable) |
| Village legal-aid clinics | 3,659 (1 per 163 villages) | 2024 | same |
| Tele-Law cases registered / given advice | 1,13,20,898 / 1,11,79,535 | 30 Jun 2025 | [PIB](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc2025118687401.pdf) |
| Cases pending, all courts | 5.39 crore | 31 Dec 2025 | [Moneylife (Govt reply)](https://www.moneylife.in/article/court-case-pendency-rises-to-539-crore-supreme-court-sees-11-percentage-jump-in-one-year-govt/79667.html) |
| Cases pending, district and subordinate courts | 4.76 crore | 31 Dec 2025 | [IANS](https://ianslive.in/over-476-crore-cases-pending-across-indian-courts-govt-tells-parliament--20260213184542) |
| Internet subscriptions (not unique people) | 1,092.79 million | 31 Mar 2026 | [TRAI PR 127/2026](https://trai.gov.in/sites/default/files/2026-10/PR_No127of2026.pdf) |
| Active internet users / rural share | ~958 million / 57% | 2025 | [IAMAI-Kantar via YourStory](https://yourstory.com/2026/01/indias-internet-user-base-crosses-950-million-2025-iamai-report) |
| ChatGPT weekly active users in India | 100 million | Feb 2026 | [TechCrunch](https://www.techcrunch.com/2026/02/15/india-has-100m-weekly-active-chatgpt-users-sam-altman-says/) |
| Monthly active users: ChatGPT / Gemini / Perplexity / Meta AI app | 180M / 118M / 19M / 12M | Jan 2026 | Sensor Tower via [TechCrunch](https://techcrunch.com/?p=3095753) (the Meta AI figure is the standalone app only, not usage inside WhatsApp) |
| WhatsApp users in India | 500M+ | 2024–25 | [Rest of World](https://restofworld.org/2025/whatsapp-pay-download-india/) |
| People aged 15+ able to send email with attachment | 43.5% (rural 36.9%) | Jan–Mar 2025 | NSO CMS Telecom 2025 via [Factly](https://factly.in/data-while-telephone-ownership-reaches-near-100-slow-improvement-in-other-abilities) |
| Indian legal QA, English vs Hindi (GPT-4o) | 78.83% vs 71.02% | 2025 | [BhashaBench V1](https://arxiv.org/html/2510.25409v2) |
| LLM legal hallucination rate (US case law) | ≥58% (69–88% on older models) | 2024 | [Stanford](https://arxiv.org/pdf/2401.01301) |
| Cyber fraud money frozen via CFCFRMS/1930 | ~₹7,130 crore across 23 lakh cases | Dec 2025 | [DeshGujarat](https://deshgujarat.com/?p=269078) **[Secondary]** |
| Feature-phone users | 250–350 million (estimates) | 2024–25 | **[Unverified]** [TechCrunch/IDC](https://techcrunch.com/?p=2806846) |

**Unverified or not found:** an India-specific count of AI-hallucination court cases (Charlotin's database lists several Indian entries but no tally was retrieved: [database](https://www.damiencharlotin.com/hallucinations/)); any peer-reviewed IPC-vs-BNS chatbot accuracy study; Nyaya Setu usage numbers (none published); a current Jugalbandi status.

---

## (D) Recommended differentiators, ranked by impact vs effort

| # | Differentiator | Gap(s) | Impact | Effort | Why this rank |
|---|---|---|---|---|---|
| 1 | **Ask incident date + state first; switch IPC/BNS automatically and show both sections** | 2, 3 | High | **Low** | One intake step plus an IPC↔BNS mapping table (public). Fixes the error most specific to India |
| 2 | **Legal-aid eligibility check → district DLSA / 14454 / 15100 handoff, with a prefilled application** | 7, 8 | High | Low–Med | ~80% qualify and very few use it. Nobody joins eligibility, application and contact today |
| 3 | **Grounded answers with visible citations to the bare act, a "verified on" date, and refusal when unsupported** | 1, 4 | High | Medium | Directly answers the Supreme Court's 2026 concerns. Trust is the brand. Never generate case law |
| 4 | **Deadline engine + reminders** (s.138, consumer 2 years, RTI 30/30/90, e-FIR 3-day signature, legal aid 7-day decision, 1930 urgency) | 5 | High | Medium | Missing a deadline is often fatal and can't be undone. Generic reminders exist, but nothing computes the legal deadline |
| 5 | **Portal filing packs** (cybercrime/1930 urgent flow, e-Jagriti, RTI Online/state, NALSA application) built on the existing FIR/RTI drafts | 6 | High | Low–Med | Builds on Legal Drafts. Make sure every e-Daakhil reference is updated to e-Jagriti |
| 6 | **Hindi-first, voice-first, "simple words" mode** | 9 | High | Medium | Speech hook already exists. Gemini's Hindi quality is unmeasured, so test on BhashaBench-Legal-style items |
| 7 | **Verified local directory** (police station, DLSA, consumer commission, cyber cell) with last-verified dates | 8 | Med–High | Medium (data upkeep) | Stops the model making up phone numbers. Extends Nearby Help |
| 8 | **Case journal**: the user saves their CNR or complaint number, logs events, gets "what happens next" explainers | 5, 6 | Medium | Medium | Do it manually first. **No official eCourts API was found, so don't scrape without permission** |
| 9 | **Privacy-first mode** (guest use, delete, minimal retention, honest note about Gemini processing) | 10 | Medium | Low | Cheap. Matters most for domestic-violence and criminal queries |
| 10 | **WhatsApp or IVR channel** | 9 | High reach | High + policy risk | Meta's Jan 2026 policy targets *general-purpose* bots; a task-specific legal bot is probably allowed, but Meta keeps discretion. Nyaya Setu already occupies WhatsApp. Do this later |

**Positioning line this evidence supports (no comparison with "another chatbot" needed):**
> *"Nyay Mitra works out which law applies to your date and your state, tells you your deadline, and gets you to your free government lawyer, with the section number on every answer."*

**What not to claim:** "100% accurate", "replaces a lawyer", "private" (while chats go through a third-party LLM), or "cheaper than ChatGPT" (ChatGPT is free in India).
