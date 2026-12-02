import type { ServiceCategory } from '../../constants/HomeServiceTheme';
// ============================================
// REVIEW MODELS
// ============================================

export interface ReviewTag {
  id: string;
  label: string;
  icon: string;
}

export interface ReviewProvider {
  id: string;
  name: string;
  image: string;
  /** Undefined when the server could not resolve the provider's trade.
   *  Never guess a value here — see toServiceCategory(). */
  category?: ServiceCategory;
}

export interface ReviewServiceDetails {
  type: string;
  description: string;
  completedAt: string;
  amount: number;
}

export interface ReviewData {
  provider: ReviewProvider;
  serviceDetails: ReviewServiceDetails;
  availableTags: ReviewTag[];
}

export interface SubmittedReview {
  id: string;
  rating: number;
  feedback: string;
  tags: string[];
  createdAt: string;
}
