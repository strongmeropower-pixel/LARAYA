import type { Passenger, PassengerErrors } from "@/types/booking";

const NAME_PATTERN = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]+(?:['-][a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]+)*$/;
const DOCUMENT_PATTERN = /^[VEJPvejp]-\d{6,9}$/;
const PHONE_PATTERN = /^(?:\+?58[\s-]?)?0?4\d{2}[\s.-]?\d{3}[\s.-]?\d{4}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

export function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("58")) return `0${digits.slice(2)}`;
  if (digits.startsWith("4") && digits.length === 10) return `0${digits}`;
  return digits;
}

export function formatPhoneDisplay(value: string): string {
  const digits = normalizePhone(value);
  if (digits.length !== 11 || !digits.startsWith("04")) return value.trim();
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}

export function validatePassenger(passenger: Passenger): PassengerErrors {
  const errors: PassengerErrors = {};
  const fullName = passenger.fullName.trim();
  const documentId = passenger.documentId.trim().toUpperCase();
  const phone = passenger.phone.trim();
  const email = passenger.email.trim();

  if (fullName.length === 0) {
    errors.fullName = "Ingresa tu nombre completo.";
  } else {
    const words = fullName.split(/\s+/);
    if (words.length < 2) {
      errors.fullName = "Ingresa nombre y apellido.";
    } else if (words.some((word) => word.length < 2 || !NAME_PATTERN.test(word))) {
      errors.fullName = "Usa solo letras y al menos dos palabras.";
    }
  }

  if (documentId.length === 0) {
    errors.documentId = "Ingresa tu documento de identidad.";
  } else if (!DOCUMENT_PATTERN.test(documentId)) {
    errors.documentId = "Formato válido: V-12345678.";
  }

  if (phone.length === 0) {
    errors.phone = "Ingresa tu teléfono o WhatsApp.";
  } else if (!PHONE_PATTERN.test(phone) || normalizePhone(phone).length !== 11) {
    errors.phone = "Formato válido: 0412 123 4567.";
  }

  if (email.length === 0) {
    errors.email = "Ingresa tu correo electrónico.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Ingresa un correo válido.";
  }

  return errors;
}

export function isValidPassenger(passenger: Passenger): boolean {
  return Object.keys(validatePassenger(passenger)).length === 0;
}

export function normalizePassenger(passenger: Passenger): Passenger {
  return {
    fullName: passenger.fullName.trim().replace(/\s+/g, " "),
    documentId: passenger.documentId.trim().toUpperCase(),
    phone: formatPhoneDisplay(passenger.phone),
    email: passenger.email.trim().toLowerCase(),
  };
}
