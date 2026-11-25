// Use 55 + DDD + telefone, apenas dígitos, quando houver um número oficial.
export const contact = {
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  instagram: "",
  email: "",
};

export function whatsappLink(message: string) {
  const number = contact.whatsapp.trim();
  if (!/^55[1-9][0-9](?:[2-5][0-9]{7}|9[0-9]{8})$/.test(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
