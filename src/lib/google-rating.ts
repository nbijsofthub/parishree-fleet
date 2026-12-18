import { siteConfig } from "@/src/config/site-config";

export interface GoogleReview {
  rating: number;
  text: string;
  authorName: string;
  authorUrl?: string;
  relativePublishTimeDescription: string;
}

export interface GoogleRating {
  rating: number;
  reviewCount: number;
  profileUrl: string;
  reviews: GoogleReview[];
}

export async function getGoogleRating(): Promise<GoogleRating> {
  const fallback: GoogleRating = siteConfig.googleRating;
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    const missingSettings = [
      !apiKey && "GOOGLE_PLACES_API_KEY",
      !placeId && "GOOGLE_PLACE_ID"
    ].filter((setting): setting is string => Boolean(setting));
    console.warn(
      `[google-rating] Missing ${missingSettings.join(" and ")}; using the static rating fallback.`
    );
    return fallback;
  }

  try {
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${placeId}`,
      {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "rating,userRatingCount,googleMapsUri,reviews.rating,reviews.text,reviews.authorAttribution,reviews.relativePublishTimeDescription"
        },
        next: { revalidate: 86400 }
      }
    );

    if (!response.ok) {
      console.warn(
        `[google-rating] Places API returned HTTP ${response.status}; using the static rating fallback.`
      );
      return fallback;
    }

    const data = (await response.json()) as {
      rating?: unknown;
      userRatingCount?: unknown;
      googleMapsUri?: unknown;
      reviews?: {
        rating?: unknown;
        text?: { text?: unknown };
        authorAttribution?: { displayName?: unknown; uri?: unknown };
        relativePublishTimeDescription?: unknown;
      }[];
    };

    if (typeof data.rating !== "number" || data.rating <= 0) {
      console.warn(
        "[google-rating] Places API returned no positive rating; using the static rating fallback."
      );
    }

    return {
      rating:
        typeof data.rating === "number" && data.rating > 0
          ? data.rating
          : fallback.rating,
      reviewCount:
        typeof data.userRatingCount === "number"
          ? data.userRatingCount
          : fallback.reviewCount,
      profileUrl:
        typeof data.googleMapsUri === "string" && data.googleMapsUri
          ? data.googleMapsUri
          : fallback.profileUrl,
      reviews:
        data.reviews?.flatMap((review) => {
          const text = review.text?.text;
          const authorName = review.authorAttribution?.displayName;
          if (
            typeof review.rating !== "number" ||
            typeof text !== "string" ||
            !text ||
            typeof authorName !== "string" ||
            !authorName
          ) {
            return [];
          }
          return [{
            rating: review.rating,
            text,
            authorName,
            authorUrl:
              typeof review.authorAttribution?.uri === "string"
                ? review.authorAttribution.uri
                : undefined,
            relativePublishTimeDescription:
              typeof review.relativePublishTimeDescription === "string"
                ? review.relativePublishTimeDescription
                : ""
          }];
        }) ?? fallback.reviews
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown request error";
    console.warn(
      `[google-rating] Places API request failed (${message}); using the static rating fallback.`
    );
    return fallback;
  }
}
