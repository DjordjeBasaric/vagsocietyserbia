import { EVENT_LOCATION_URL } from "@/lib/event";

export type EmailLanguage = "sr" | "en";
type EmailContent = { subject: string; text: string; html: string };

const SITE_URL = "https://www.vagsocietyserbia.com";
const RESORT_EMAILS = ["info@kovilovoresort.rs", "pero.radovanac@kovilovoresort.rs"];

// Podaci o skupu koji se pojavljuju u mejlovima
const EVENT = {
  sr: {
    name: "VAG Society Event 2027",
    date: "22. i 23. maj 2027.",
    location: "Kovilovo Resort, Beograd",
    arrival: "Subota, 22. maj, 09:00–12:00",
    ticket: "3.000 dinara",
    program: ["Subota, 12:00–21:00", "Nedelja, 09:00–13:00"],
  },
  en: {
    name: "VAG Society Event 2027",
    date: "May 22 and 23, 2027",
    location: "Kovilovo Resort, Belgrade",
    arrival: "Saturday, May 22, 09:00–12:00",
    ticket: "3,000 RSD",
    program: ["Saturday, 12:00–21:00", "Sunday, 09:00–13:00"],
  },
};

/** Ime dolazi iz javne forme, pa ne sme da unese HTML u mejl. */
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const paragraph = (html: string) =>
  `<p class="text" style="margin:0 0 16px;font-size:17px;line-height:1.6;color:#3f3f46;">${html}</p>`;

const heading = (text: string) =>
  `<h2 class="title" style="margin:40px 0 12px;font-size:20px;line-height:1.3;font-weight:600;color:#0a0a0a;">${text}</h2>`;

const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 0;"><tr>
    <td class="button" style="border-radius:999px;background-color:#0a0a0a;">
      <a class="button-text" href="${escapeHtml(href)}" style="display:inline-block;padding:15px 28px;font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;">${label}</a>
    </td></tr></table>`;

const details = (rows: Array<[label: string, value: string]>) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0 0;">${rows
    .map(
      ([label, value]) => `<tr><td class="line" style="padding:14px 0;border-top:1px solid #e4e4e7;">
        <p class="muted" style="margin:0 0 2px;font-size:14px;line-height:1.5;color:#71717a;">${label}</p>
        <p class="title" style="margin:0;font-size:17px;line-height:1.5;font-weight:600;color:#0a0a0a;">${value}</p>
      </td></tr>`
    )
    .join("")}</table>`;

const list = (items: string[]) =>
  `<ul class="text" style="margin:0;padding:0 0 0 20px;font-size:17px;line-height:1.6;color:#3f3f46;">${items
    .map((item) => `<li style="margin:0 0 8px;">${item}</li>`)
    .join("")}</ul>`;

const resortLinks = RESORT_EMAILS.map(
  (email) => `<a class="title" href="mailto:${email}" style="color:#0a0a0a;">${email}</a>`
).join("<br>");

function layout(
  language: EmailLanguage,
  { title, preview, body, photo = true }: { title: string; preview: string; body: string; photo?: boolean }
) {
  // Logo je deo slike, da ga tamna tema u aplikacijama za mejl ne bi sakrila
  const header = photo
    ? { src: `${SITE_URL}/email/zaglavlje-2027.jpg`, height: 375 }
    : { src: `${SITE_URL}/email/logo.jpg`, height: 150 };

  return `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${title}</title>
  <style>
    :root { color-scheme: light dark; }
    @media (prefers-color-scheme: dark) {
      .page { background-color: #0a0a0a !important; }
      .card { background-color: #18181b !important; }
      .title { color: #ffffff !important; }
      .text { color: #d4d4d8 !important; }
      .muted { color: #a1a1aa !important; }
      .line { border-color: #3f3f46 !important; }
      .button { background-color: #ffffff !important; }
      .button-text { color: #0a0a0a !important; }
    }
    @media (min-width: 600px) {
      .content { padding: 44px 48px 48px !important; }
    }
  </style>
</head>
<body class="page" style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;">${preview}</div>
  <table class="page" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;">
    <tr>
      <td align="center" style="padding:16px 8px 32px;">
        <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
        <table class="card" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#ffffff;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="background-color:#0a0a0a;border-radius:20px 20px 0 0;">
              <a href="${SITE_URL}"><img src="${header.src}" alt="VAG Society Serbia" width="600" height="${header.height}" style="display:block;width:100%;height:auto;border:0;border-radius:20px 20px 0 0;color:#ffffff;font-size:22px;"></a>
            </td>
          </tr>
          <tr>
            <td class="content" align="left" style="padding:32px 24px 36px;">
              <h1 class="title" style="margin:0 0 20px;font-size:32px;line-height:1.15;font-weight:700;letter-spacing:-0.02em;color:#0a0a0a;">${title}</h1>
              ${body}
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
        <p class="muted" style="margin:24px 0 0;font-size:14px;line-height:1.7;color:#71717a;">
          ${language === "en" ? "Best regards," : "Srdačan pozdrav,"} VAG Society Serbia<br>
          <a class="muted" href="${SITE_URL}" style="color:#71717a;">vagsocietyserbia.com</a> &nbsp;
          <a class="muted" href="https://www.instagram.com/vag_society_serbia/" style="color:#71717a;">Instagram</a>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildPendingEmail(language: EmailLanguage, firstName: string): EmailContent {
  const event = EVENT[language];
  const name = escapeHtml(firstName);

  if (language === "en") {
    return {
      subject: "Registration received - Vag Society Serbia event",
      text: `Hi ${firstName}, thank you for registering for ${event.name} (${event.date}, ${event.location}). Your registration is pending approval. We'll email you once it has been reviewed.`,
      html: layout(language, {
        title: "Registration received",
        preview: "Your registration is pending approval. We'll email you once it has been reviewed.",
        body:
          paragraph(`Hi ${name},`) +
          paragraph(`Thank you for registering for ${event.name}.`) +
          paragraph(
            "Your registration is pending approval. Our team will review it and contact you by email with further information."
          ) +
          details([
            ["Date", event.date],
            ["Location", event.location],
          ]),
      }),
    };
  }

  return {
    subject: "Prijava primljena - Vag Society Serbia skup",
    text: `Poštovani, hvala vam na prijavi za ${event.name} (${event.date} ${event.location}). Prijava je na čekanju. Javićemo vam se emailom kada je pregledamo.`,
    html: layout(language, {
      title: "Prijava je primljena",
      preview: "Prijava je na čekanju. Javićemo vam se emailom kada je pregledamo.",
      body:
        paragraph("Poštovani,") +
        paragraph(`Hvala vam na prijavi za ${event.name}.`) +
        paragraph(
          "Prijava je trenutno na čekanju. Naš tim će je pregledati i javiti vam se emailom sa daljim informacijama."
        ) +
        details([
          ["Datum", event.date],
          ["Lokacija", event.location],
        ]),
    }),
  };
}

export function buildApprovedEmail(language: EmailLanguage, firstName: string): EmailContent {
  const event = EVENT[language];
  const name = escapeHtml(firstName);
  const program = event.program.join("<br>");

  if (language === "en") {
    return {
      subject: "Registration approved - Vag Society Serbia event",
      text: `Hi ${firstName}, your registration for ${event.name} has been approved.

Date: ${event.date}
Location: ${event.location}
Arrival and registration: ${event.arrival}
Event: ${event.program.join("; ")}
Ticket price: ${event.ticket}

Accommodation at the venue: ${RESORT_EMAILS.join(", ")}. The price list is attached.

See you at the event!`,
      html: layout(language, {
        title: "Your registration is approved",
        preview: `See you at the event, ${event.date}, ${event.location}.`,
        body:
          paragraph(`Hi ${name},`) +
          paragraph(
            `We are pleased to inform you that your registration has been approved and you are officially part of ${event.name}.`
          ) +
          details([
            ["Date", event.date],
            ["Location", event.location],
            ["Arrival and registration", event.arrival],
            ["Event", program],
            ["Ticket price", event.ticket],
          ]) +
          button(EVENT_LOCATION_URL, "Open the map") +
          heading("Important notes") +
          list([
            "The vehicle must arrive clean and ready for display.",
            "Following the instructions of security and the organizers is mandatory.",
            "Leaving the exhibition area during the event is not allowed without the organizer's approval.",
            "We recommend that the vehicle stays at the location during the event day, unless agreed otherwise with the organizer.",
          ]) +
          heading("Accommodation") +
          paragraph(
            "If you need accommodation, you can book at the resort located at the event venue itself. The price list is attached to this email."
          ) +
          paragraph(`For reservations, please contact:<br>${resortLinks}`),
      }),
    };
  }

  return {
    subject: "Prijava odobrena - Vag Society Serbia skup",
    text: `Poštovani, vaša prijava za ${event.name} je odobrena.

Datum: ${event.date}
Lokacija: ${event.location}
Dolazak i prijava učesnika: ${event.arrival}
Trajanje događaja: ${event.program.join("; ")}
Cena ulaznice: ${event.ticket}

Smeštaj na lokaciji skupa: ${RESORT_EMAILS.join(", ")}. Cenovnik je u prilogu.

Vidimo se na skupu!`,
    html: layout(language, {
      title: "Prijava je odobrena",
      preview: `Vidimo se na skupu, ${event.date} ${event.location}.`,
      body:
        paragraph("Poštovani,") +
        paragraph(
          `Zadovoljstvo nam je da vas obavestimo da je vaša prijava odobrena i da ste zvanično deo skupa ${event.name}.`
        ) +
        details([
          ["Datum", event.date],
          ["Lokacija", event.location],
          ["Dolazak i prijava učesnika", event.arrival],
          ["Trajanje događaja", program],
          ["Cena ulaznice", event.ticket],
        ]) +
        button(EVENT_LOCATION_URL, "Otvori mapu") +
        heading("Važne napomene") +
        list([
          "Vozilo mora doći čisto i spremno za izlaganje.",
          "Poštovanje uputstava redara i organizacije je obavezno.",
          "Nije dozvoljeno napuštanje izložbenog prostora bez odobrenja organizatora tokom trajanja događaja.",
          "Preporuka je da vozilo ostane na lokaciji tokom dana događaja, osim u slučaju ranijeg dogovora sa organizatorom.",
        ]) +
        heading("Smeštaj") +
        paragraph(
          "Ako vam je potreban smeštaj, možete rezervisati resort koji se nalazi na samoj lokaciji skupa. Cenovnik je priložen ovom emailu."
        ) +
        paragraph(`Za rezervacije kontaktirajte:<br>${resortLinks}`),
    }),
  };
}

export function buildDeclinedEmail(language: EmailLanguage, firstName: string): EmailContent {
  const event = EVENT[language];
  const name = escapeHtml(firstName);

  if (language === "en") {
    return {
      subject: "Registration declined - Vag Society Serbia event",
      text: `Hi ${firstName}, thank you for registering for ${event.name}. Unfortunately, your registration was not selected this time. We hope to see you at one of our next events!`,
      html: layout(language, {
        title: "About your registration",
        preview: `Thank you for registering for ${event.name}.`,
        photo: false,
        body:
          paragraph(`Hi ${name},`) +
          paragraph(`Thank you for registering for ${event.name} and for your interest in being part of our event.`) +
          paragraph(
            "After reviewing all registrations, we are sorry to inform you that yours was not selected this time, as this edition focuses on vehicles that best match the current concept and selection criteria."
          ) +
          paragraph(
            "This decision does not diminish the effort you have put in or the quality of your vehicle, and we hope to see you at one of the next events organized by VAG Society Serbia."
          ) +
          paragraph("Thank you for your understanding and support."),
      }),
    };
  }

  return {
    subject: "Prijava odbijena - Vag Society Serbia skup",
    text: `Poštovani, hvala vam na prijavi za ${event.name}. Nažalost, vaša prijava ovog puta nije odabrana. Nadamo se da ćemo se videti na nekom od narednih događaja!`,
    html: layout(language, {
      title: "Obaveštenje o prijavi",
      preview: `Hvala vam na prijavi za ${event.name}.`,
      photo: false,
      body:
        paragraph("Poštovani,") +
        paragraph(
          `Zahvaljujemo vam se na prijavi za ${event.name} i na interesovanju da budete deo našeg događaja.`
        ) +
        paragraph(
          "Nakon pregleda svih prijava, obaveštavamo vas da vaša prijava ovog puta nije odabrana, jer se u ovom izdanju događaja fokusiramo na vozila koja se u najvećoj meri uklapaju u trenutni koncept i selekcione kriterijume."
        ) +
        paragraph(
          "Ova odluka ne umanjuje trud niti kvalitet vašeg vozila i nadamo se da ćemo imati priliku da vas vidimo na nekom od narednih događaja u organizaciji VAG Society Serbia."
        ) +
        paragraph("Hvala vam na razumevanju i podršci."),
    }),
  };
}
