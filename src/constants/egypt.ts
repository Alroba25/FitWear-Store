import type {
  ShippingAddress,
  ShippingAddressErrors,
} from "@/types/checkout";

export const EGYPT_GOVERNORATES: string[] = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Qalyubia",
  "Dakahlia",
  "Sharqia",
  "Gharbia",
  "Monufia",
  "Beheira",
  "Kafr El Sheikh",
  "Damietta",
  "Port Said",
  "Ismailia",
  "Suez",
  "Faiyum",
  "Beni Suef",
  "Minya",
  "Assiut",
  "Sohag",
  "Qena",
  "Luxor",
  "Aswan",
  "Red Sea",
  "New Valley",
  "Matrouh",
  "North Sinai",
  "South Sinai",
];

export const EMPTY_SHIPPING_ADDRESS: ShippingAddress = {
  fullName: "",
  phone: "",
  governorate: "",
  cityArea: "",
  streetAddress: "",
  buildingNumber: "",
  apartmentFloor: "",
  notes: "",
};

/**
 * Validates Egyptian mobile numbers:
 * - Local 11-digit format: 010 / 011 / 012 / 015 + 8 digits (e.g., 01012345678)
 * - International format: +20 10/11/12/15 + 8 digits or 0020...
 */
export function isValidEgyptianMobile(rawPhone: string): boolean {
  const cleaned = rawPhone.replace(/[\s\-()]/g, "");
  return /^(?:(?:\+20|0020)1[0125]\d{8}|01[0125]\d{8})$/.test(cleaned);
}

export function validateShippingAddress(address: ShippingAddress): {
  isValid: boolean;
  errors: ShippingAddressErrors;
} {
  const errors: ShippingAddressErrors = {};

  if (!address.fullName.trim()) {
    errors.fullName = "Full name is required.";
  } else if (address.fullName.trim().length < 3) {
    errors.fullName = "Please enter your full name (at least 3 characters).";
  }

  if (!address.phone.trim()) {
    errors.phone = "Egyptian mobile phone number is required.";
  } else if (!isValidEgyptianMobile(address.phone)) {
    errors.phone =
      "Enter a valid Egyptian mobile number (e.g. 01012345678 or +201012345678).";
  }

  if (
    !address.governorate.trim() ||
    !EGYPT_GOVERNORATES.includes(address.governorate)
  ) {
    errors.governorate = "Please select a governorate.";
  }

  if (!address.cityArea.trim()) {
    errors.cityArea = "City or area is required.";
  }

  if (!address.streetAddress.trim()) {
    errors.streetAddress = "Street address is required.";
  }

  if (!address.buildingNumber.trim()) {
    errors.buildingNumber = "Building number is required.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
