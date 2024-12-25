export const businessCategories = {
  technology: "news/Technology",
  finance: "news/Business/Finance",
  healthcare: "news/Business/Healthcare",
  retail: "news/Business/Retail",
  manufacturing: "news/Business/Manufacturing",
  energy: "news/Business/Energy",
  automotive: "news/Business/Automotive",
  realestate: "news/Business/RealEstate",
  telecom: "news/Business/Telecommunications",
  media: "news/Business/Media",
  agriculture: "news/Business/Agriculture",
  aerospace: "news/Business/Aerospace",
  cryptocurrency: "news/Business/Cryptocurrency",
  banking: "news/Business/Banking",
  insurance: "news/Business/Insurance"
} as const;

export type BusinessCategory = keyof typeof businessCategories;

export const getCategoryUri = (category: BusinessCategory | BusinessCategory[]): string | string[] => {
  if (Array.isArray(category)) {
    return category.map(cat => businessCategories[cat]);
  }
  return businessCategories[category];
};