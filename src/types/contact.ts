export interface ContactInfo {
  instagramLabel: string;
  instagramUrl: string;
  facebookLabel: string;
  facebookUrl: string;
  lineLabel: string;
  lineUrl: string;
  phoneLabel: string;
  phoneHref: string;
  websiteLabel: string;
  websiteUrl: string;
  addressNote: string;
  openHours: string;
  updatedAt: string;
}

export type ContactInput = Omit<ContactInfo, "updatedAt">;
