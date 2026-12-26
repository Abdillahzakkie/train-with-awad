// A client review. Reviews live in the database only; nothing ships as a sample.

export interface ITestimonial {
	name: string;
	quote: string;
	detail?: string;
	rating?: number;
}
