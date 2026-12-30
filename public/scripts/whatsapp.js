// Click to chat opens a prefilled draft. The visitor confirms delivery in WhatsApp.
export const WHATSAPP_NUMBER = '917820902161';

export function formatBookingMessage({ name, phone, service, date, note, visitType = "Shop appointment", homeAddress = "", homeMap = "" }) {
  return [
    'Hello Dastus Hair and Beauty Saloon, I would like to request an appointment.',
    '',
    `Name: ${name.trim()}`,
    `Phone: ${phone.trim()}`,
    `Service: ${service.trim()}`,
    `Preferred date: ${date.trim()}`,
    'Visit: ' + visitType,
    ...(visitType === 'Home service' ? ['Home address: ' + homeAddress.trim(), 'Home map: ' + homeMap.trim()] : ['Shop: Jadhav Nagar, Vadgaon Budruk, Pune', 'Map: https://www.google.com/maps/search/?api=1&query=18.4668447,73.8277481']),
    ...(note.trim() ? [`Notes: ${note.trim()}`] : []),
    '',
    'Please confirm availability. Thank you!',
  ].join('\n');
}

export function bookingWhatsAppUrl(details) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(formatBookingMessage(details))}`;
}
