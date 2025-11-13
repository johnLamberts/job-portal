export interface ApplicantRegistrationData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  nationality: string;
  country: string;
  currentAddress: string;
  gender: string;
  birthDate: string;
  maritalStatus: string;
  //   photoId: string | null;
  firstLanguage: string;
  secondLanguage: string | undefined;
  thirdLanguage: string | undefined;
  phoneNumbers: { countryCode: string; phoneNumber: string }[];
}

export interface PhoneNumber {
  countryCode: string;
  phoneNumber: string;
}
