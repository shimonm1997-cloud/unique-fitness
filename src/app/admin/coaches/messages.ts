/** נוסחי הוואטסאפ. ההודעה נפתחת בוואטסאפ של המנהל/ת ונשלחת רק בלחיצה שם. */
const first = (name: string) => name.trim().split(/\s+/)[0];

export const inviteText = (name: string, link: string) =>
  `היי ${first(name)}, הכנו עבורך את השאלון האישי לצוות המאמנים של UNIQUE FITNESS.\nנשמח לתשובות כנות ומפורטות.\n\nהקישור האישי שלך (לא להעביר הלאה):\n${link}`;

export const reminderText = (name: string, link: string) =>
  `היי ${first(name)}, תזכורת קטנה: השאלון האישי של UNIQUE FITNESS עדיין מחכה לך. חשוב לנו לשמוע אותך.\n\nהקישור האישי שלך:\n${link}`;

export const whatsappTo = (phone: string, text: string) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
