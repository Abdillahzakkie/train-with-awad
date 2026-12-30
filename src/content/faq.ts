// Frequently asked questions, seeded into an empty database. The admin owns them
// after that.

export interface IFaq {
	question: string;
	answer: string;
}

export const FAQS: IFaq[] = [
	{
		question: "How does online coaching work?",
		answer: "You apply, we have a quick call, you choose your package, and I build your training and food. You train, send me a video when you want your form checked, and we check in every Sunday.",
	},
	{
		question: "Can I train with you in person?",
		answer: "Yes. I come to your gym in Northampton and train you one to one. It’s £40 a session.",
	},
	{
		question: "How do I pay, and can I cancel?",
		answer: "You pay for your package with a secure link. The prices are on the Online coaching page, and I’ll confirm yours and how you can pay before you buy. You have 14 days to change your mind. Nothing renews on its own.",
	},
	{
		question: "What if I don’t have a gym membership?",
		answer: "You’ll need to join a gym first. Pick one that suits you, check with me before you pay for it, and I’ll meet you there. The membership is separate from my £40.",
	},
	{
		question: "What if I need to cancel an in-person session?",
		answer: "Give me 24 hours’ notice and you can move it for free or get your money back. With less notice, I keep £20. If you’re ill or it’s an emergency, there’s no charge.",
	},
	{
		question: "I’m a complete beginner. Is this for me?",
		answer: "Yes. Your plan starts where you are. I’ll teach you every exercise and check your form on video.",
	},
	{
		question: "Do I need a gym?",
		answer: "A commercial gym is best. A well-equipped home gym can work too: tell me what you have when you apply and I’ll build around it.",
	},
	{
		question: "How much time will it take?",
		answer: "Most plans are 3 to 4 sessions a week, 45 to 60 minutes each, plus about 10 minutes for your Sunday check-in.",
	},
	{
		question: "Will I have to eat chicken and rice every day?",
		answer: "No. You get calorie and protein targets and simple swaps for the food you already eat, including halal options.",
	},
	{
		question: "What happens during Ramadan?",
		answer: "Your training and food are adjusted around fasting, so you keep your progress through the month.",
	},
];
