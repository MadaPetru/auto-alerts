export function normalizePlate(raw: string) {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function isValidRoPlate(plate: string) {
  return /^[A-Z]{1,2}\d{2,3}[A-Z]{3}$/.test(plate);
}

export function normalizeVin(raw: string) {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function isValidVin(vin: string) {
  return /^[A-HJ-NPR-Z0-9]{5,17}$/.test(vin);
}

export function normalizeSerial(raw: string) {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}
