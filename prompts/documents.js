const orNotProvided = (value) => value || 'Not Provided';

/** FIR complaint letter. `fields` is the request body of POST /docs. */
export const buildFirPrompt = ({
  language,
  description,
  policeStation,
  name,
  address,
  contact,
  occupation,
  accusedName,
  accusedAddress,
  relationshipToComplainant,
  incidentDate,
  incidentTime,
  incidentPlace,
  natureOfOffense,
  witnesses,
  evidence,
  actionRequest,
}) => `
You are a legal assistant. Based on the given incident description, draft a formal FIR complaint letter in proper format.
You must automatically include all applicable Indian laws and IPC sections relevant to the incident.
Do NOT add any explanations, optional content, metadata, headings, or extra comments.
Return ONLY the finalized FIR letter — strictly in plain letter format.
Ensure all placeholders are correctly filled based on the input context.
Language for the letter: ${language}

---
Applicant Details:
- Name: ${name}
- Address: ${address}
- Contact: ${contact}
- Occupation: ${occupation}

Accused Details:
- Name: ${accusedName}
- Address: ${accusedAddress}
- Relationship to Complainant: ${relationshipToComplainant}

Incident Details:
- Date: ${incidentDate}
- Time: ${incidentTime}
- Place: ${incidentPlace}
- Nature of Offense: ${natureOfOffense}
- Description: ${description}

Additional Info:
- Witnesses: ${witnesses}
- Evidence: ${evidence}
- Requested Action: ${actionRequest}

Police Station: ${policeStation}
---
`.trim();

/** RTI application, in Hindi or English. `fields` is the request body of POST /docs. */
export const buildRtiPrompt = ({
  language,
  fullName,
  fatherOrHusbandName,
  rtiAddress: address,
  pinCode,
  officePhone,
  residencePhone,
  mobile,
  isBPL,
  paymentMode,
  refNumber,
  paymentDate,
  issuingAuthority,
  amount,
  infoRequired,
  preferredFormat,
  place,
  date,
}) => {
  if (language === 'Hindi') {
    return `आप एक कानूनी सहायक एआई हैं। नीचे दिए गए विवरणों के आधार पर, कृपया सूचना का अधिकार अधिनियम 2005 के अंतर्गत एक औपचारिक आवेदन पत्र तैयार करें।

निर्देश:
- आवेदन पत्र को इस शीर्षक से प्रारंभ करें: "सूचना के अधिकार अधिनियम 2005 के अंतर्गत सूचना प्राप्त करने हेतु आवेदन प्रपत्र"
- प्राप्तकर्ता: केंद्रीय जन सूचना अधिकारी, पर्यटन मंत्रालय, भारत सरकार, C-1 हटमेंट्स, डलहौज़ी रोड, नई दिल्ली – 110011
- क्रमांक 1 से 7 तक स्पष्ट रूप से विवरण भरें
- अंत में निम्नलिखित घोषणा जोड़ें:
  "मैं यह घोषणा करता/करती हूं कि मांगी गई सूचना आरटीआई अधिनियम की धारा 8 और 9 के प्रतिबंधों के अंतर्गत नहीं आती है और मेरी जानकारी के अनुसार यह आपके कार्यालय से संबंधित है।"
- स्थान और दिनांक जोड़ें
- केवल पत्र रूप में उत्तर दें — कोई अतिरिक्त टिप्पणी या व्याख्या नहीं।

आवेदक विवरण:
1. पूरा नाम: ${fullName}
2. पिता/पति का नाम: ${fatherOrHusbandName}
3. पूरा पता: ${address}
   पिन कोड: ${pinCode}
4. दूरभाष: कार्यालय - ${officePhone}, आवास - ${residencePhone}, मोबाइल - ${mobile}
5. बीपीएल श्रेणी से संबंधित: ${isBPL ? 'हां (प्रमाण संलग्न करें)' : 'नहीं'}
6. शुल्क विवरण:
   भुगतान का माध्यम: ${orNotProvided(paymentMode)}
   संदर्भ संख्या: ${orNotProvided(refNumber)}
   भुगतान की तिथि: ${orNotProvided(paymentDate)}
   जारीकर्ता संस्था: ${orNotProvided(issuingAuthority)}
   राशि: ₹${orNotProvided(amount)}/-
7. मांगी गई जानकारी: ${infoRequired}
   वांछित प्रारूप: ${preferredFormat}

स्थान: ${place}
दिनांक: ${date}`;
  }

  return `You are a legal assistant AI. Based on the applicant’s information below, generate an RTI application in the **official format** under the Right to Information Act, 2005.

Instructions:
- Start with: "APPLICATION FORMAT FOR INFORMATION UNDER RTI ACT 2005"
- Address to: Central Public Information Officer, Ministry of Tourism, Government of India, C-1 Hutments, Dalhousie Road, New Delhi -110011
- Use numbered fields 1–7 for applicant details and query
- Add the official declaration:
  "I state that the information sought does not fall within the restrictions contained in Section 8 & 9 of the RTI Act and to the best of my knowledge it pertains to your office."
- Include Place and Date
- Output ONLY the RTI application letter no extra text

Applicant Details:
1. Full Name: ${fullName}
2. Father’s/Husband’s Name: ${fatherOrHusbandName}
3. Address: ${address}
   Pin Code: ${pinCode}
4. Telephone No: Office - ${officePhone}, Residence - ${residencePhone}, Mobile - ${mobile}
5. BPL Category: ${isBPL ? 'Yes (BPL Proof Attached)' : 'No'}
6. Application Fee Details:
   Mode of Payment: ${orNotProvided(paymentMode)}
   Reference Number: ${orNotProvided(refNumber)}
   Payment Date: ${orNotProvided(paymentDate)}
   Issuing Authority: ${orNotProvided(issuingAuthority)}
   Amount Paid: Rs. ${orNotProvided(amount)}/-
7. Particulars of Information Required: ${infoRequired}
   Preferred Medium: ${preferredFormat}

Place: ${place}
Date: ${date}`;
};
