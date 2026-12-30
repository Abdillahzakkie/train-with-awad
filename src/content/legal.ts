// The privacy policy and both sets of terms, copied word for word from the
// owner's documents. Body text uses the RichText markup: "- " starts a bullet,
// **bold**, [label](link). Editable in the admin like every other page.

export interface ILegalContent {
	title: string;
	updated: string;
	intro: string;
	sections: { heading: string; body: string }[];
}

export const PRIVACY_CONTENT: ILegalContent = {
	title: "Privacy policy",
	updated: "Last updated 25 December 2026",
	intro: "This page explains what information TrainwithAwad collects, why, and what you can ask me to do with it. TrainwithAwad is run by Awad in the UK. If you have any questions, email [trainwithawad@gmail.com](mailto:trainwithawad@gmail.com).",
	sections: [
		{
			heading: "What I collect",
			body: "When you apply for coaching, the form collects:\n- Your name, age, email, social media handle, WhatsApp number (if you give it) and city.\n- Your goals, training history, job, sleep and eating habits.\n- Your answers to the health check, including any injuries or medical conditions.\nIf you train with me in person, I'll also ask for your phone number, date of birth, your gym, a health check and an emergency contact. I'd only use the emergency contact, or share your health answers with emergency services, if you needed urgent help.\nIf you become a client, I'll also keep your check-in answers, progress photos and measurements you send me, and records of your payments.",
		},
		{
			heading: "Why I collect it",
			body: "- **To assess your application and contact you about it.** You agree to this when you tick the consent box.\n- **To build a plan that is safe for you.** Health information is sensitive, so I only use it with your clear permission, which you give with the health consent box. I use it only to plan your training and food, never for anything else.\n- **To coach you,** if you become a client. This is needed to deliver what you paid for.\n- **To keep business and tax records,** because the law requires it.\nI will never sell your information or use it for adverts. I won't share your progress photos or results publicly unless you give me separate permission in writing.",
		},
		{
			heading: "Who else handles it",
			body: "- **Vercel** hosts this website, **MongoDB Atlas** stores your application form, **ImageKit** stores the site’s images and **Resend** sends me an email when you apply.\n- **Google (Gmail)** is where application alerts and our messages are stored.\n- **Payhip** handles ebook purchases, and **Stripe** handles coaching payments. If you choose **Klarna** or **Clearpay**, they handle your details too. I never see your card details.\n- **Instagram, TikTok and YouTube** show my posts on this site. When you view or play them, those companies may set their own cookies. Their privacy policies apply to that.\nSome of these companies store data outside the UK, for example in the United States. They use the legal safeguards UK law requires for transfers like this.",
		},
		{
			heading: "How long I keep it",
			body: "- If you apply and don't go ahead: deleted within 6 months.\n- If you become a client: kept while you're coached, then deleted within 12 months after you finish, unless you ask me to delete it sooner.\n- Payment records: kept for 6 years, as HMRC requires.",
		},
		{
			heading: "Your rights",
			body: "You can ask me to:\n- send you a copy of the information I hold about you\n- correct anything that's wrong\n- delete your information\n- stop using your health information. You can withdraw that permission at any time, but I may not be able to keep coaching you safely without it.\nEmail [trainwithawad@gmail.com](mailto:trainwithawad@gmail.com) and I'll reply within one month.\nIf you're unhappy with how I've handled your information, you can complain to the Information Commissioner's Office at [ico.org.uk](https://ico.org.uk/make-a-complaint/).",
		},
		{
			heading: "Cookies",
			body: "This website doesn't use its own tracking or advertising cookies. The only cookies come from the Instagram, TikTok and YouTube posts shown on the page, as explained above.",
		},
	],
};

export const TERMS_CONTENT: ILegalContent = {
	title: "Coaching terms",
	updated: "Last updated 30 December 2026",
	intro: "These terms cover TrainwithAwad 1:1 online coaching in packages of 3, 4 or 6 months, run by Awad in the UK. Please read them before you pay. If anything is unclear, email [trainwithawad@gmail.com](mailto:trainwithawad@gmail.com).",
	sections: [
		{
			heading: "What you get",
			body: "- A training plan built for you, updated as you progress.\n- Calorie and protein targets with halal-friendly food guidance.\n- A weekly check-in every Sunday with my feedback.\n- Form reviews when you send me videos.\n- Messages with me for questions between check-ins. I aim to reply within 24 hours, Monday to Saturday.\n- Adjustments to your plan for Ramadan.\nThis program is online only. It does not include medical advice or meal delivery. In-person sessions are booked separately and have their [own terms](/in-person-terms).",
		},
		{
			heading: "Price and payment",
			body: "- The packages last 3, 4 or 6 months. The prices are on the [online coaching page](/online-coaching), and I confirm yours before you pay.\n- You pay for your package by secure link before I send your plan. I'll tell you how you can pay. Klarna and Clearpay are not available everywhere.\n- If you choose Klarna or Clearpay, they decide whether to accept you. Your agreement for those payments is with them, so read their terms before you agree.",
		},
		{
			heading: "Cancelling",
			body: "**14-day cooling-off period.** You can cancel within 14 days of paying for any reason. If I've already started coaching you, at your request, I'll refund the payment minus the value of the days you've already had.\n- After the 14 days, you're agreeing to the full 3, 4 or 6 months you chose.\n- If you have a serious reason to stop early, such as illness, injury or losing your job, email me and we'll agree a fair solution together. This might be a pause or an early finish.\n- When your package ends, your coaching stops. Nothing renews on its own. If you want to carry on, choose another package.",
		},
		{
			heading: "Your health",
			body: "- I'm a fitness coach, not a doctor. My coaching is not medical advice.\n- Tell me about any injury, condition or medicine before you start, and if anything changes.\n- If you answered yes to any health check question, you must get the OK from your GP before we start.\n- Stop any exercise that causes pain, dizziness or chest discomfort, and seek medical help if you need it.\n- You train at your own risk, and you're responsible for using equipment safely.",
		},
		{
			heading: "Results",
			body: "Your results depend on how closely you follow the plan, your sleep, your food and your body. I don't guarantee a specific result. The before and after photos on this site are real clients who agreed to share them. They show what's possible, not what's promised.",
		},
		{
			heading: "Your part",
			body: "- Send your check-in each week.\n- Be honest about your training, food and health.\n- Treat me with respect, and I'll do the same. I may end coaching if someone is abusive, and I'd refund any unused time.",
		},
		{
			heading: "Age",
			body: "You must be 18 or over to buy coaching. If you're 16 or 17, a parent or guardian must agree and make the payment.",
		},
		{
			heading: "Your plan",
			body: "Your plan is for your own use. Please don't share or resell it.",
		},
		{
			heading: "Your information",
			body: "How I collect, use and store your details is explained in the [privacy policy](/privacy).",
		},
		{
			heading: "Changes and law",
			body: "If I update these terms, the changes won't affect a program you've already paid for. These terms are governed by the law of England and Wales. Nothing here affects your legal rights as a consumer.",
		},
	],
};

export const IN_PERSON_TERMS_CONTENT: ILegalContent = {
	title: "In-person training terms",
	updated: "Last updated 25 December 2026",
	intro: "These terms cover one-to-one personal training sessions with Awad, at your gym in Northampton. Please read them before you pay. If anything is unclear, email trainwithawad@gmail.com. Online coaching has its own [coaching terms](/terms).",
	sections: [
		{
			heading: "What you get",
			body: "- A 60-minute one-to-one session with me, planned around your goal.\n- I show you each exercise and help you with your form.\n- Sessions don’t include the online coaching program, a written food plan or medical advice.",
		},
		{
			heading: "Where we train",
			body: "- I don’t have my own gym. We train at the gym you already use in Northampton, or one you choose to join.\n- You arrange and pay for your own gym membership or day pass. It isn’t included in my price.\n- Before our first session, we both check that your gym allows me to train you there. Please don’t buy a new membership for our sessions until we’ve checked.\n- If the gym charges a fee for me to train you there, I’ll tell you before you pay anything, and we’ll agree what to do.\n- If the gym says no, we can agree on another gym, or I’ll refund any session you’ve paid for and haven’t had.\n- We both follow the gym’s rules.",
		},
		{
			heading: "Price and payment",
			body: "- Each session is £40. That includes my travel to gyms in Northampton.\n- You pay by secure card link when you book. Your session is confirmed once you’ve paid.\n- If my price changes, sessions you’ve already paid for stay at the price you paid.",
		},
		{
			heading: "Changing or cancelling a session",
			body: "- **24 hours’ notice or more:** move it for free, or get a full refund.\n- **Less than 24 hours’ notice:** I keep £20, because I’ve held the time for you. The other £20 is refunded or goes towards your next session.\n- **If you don’t turn up and don’t tell me:** the £40 isn’t refunded.\n- If someone else takes your slot, you won’t be charged for it.\n- If you’re ill, injured or have an emergency, message me as soon as you can. I won’t charge you for that.",
		},
		{
			heading: "If you’re late, or I am",
			body: "- If you’re late, we’ll still finish at the planned time. If you’re more than 20 minutes late and haven’t messaged me, I’ll treat it as a missed session.\n- If I’m late, I’ll add the time on or refund that part of the session.\n- If I have to cancel, you choose: a new time or a full refund.",
		},
		{
			heading: "14-day cooling-off period",
			body: "- You can cancel within 14 days of your first payment, for any reason, and get a refund for any sessions you haven’t had.\n- If you ask for a session inside those 14 days, you pay for the sessions you’ve had. Late cancellation charges don’t apply if you’re ending your training with me during the 14 days.",
		},
		{
			heading: "Your health",
			body: "- You need to complete a short health check before our first session. If you answer yes to any question, you must get the OK from your GP before we train.\n- Tell me about any injury, condition, pregnancy or medicine before we start, and if anything changes.\n- I’m a fitness coach and personal trainer, not a doctor. My coaching is not medical advice.\n- Stop and tell me straight away if you feel pain, dizziness or chest discomfort.\n- If I don’t think it’s safe for you to train that day, I’ll stop the session and we’ll agree what happens next.\n- Sometimes I may need to touch you lightly to correct your form. I’ll always ask first, and you can say no.",
		},
		{
			heading: "Responsibility",
			body: "- I’ll coach you with reasonable care and skill.\n- Exercise always carries some risk. Please follow my instructions and the gym’s safety rules, and tell me if something doesn’t feel right.\n- I’m not responsible for the gym’s building, its equipment or your belongings, unless the problem was my fault.\n- Nothing in these terms limits my responsibility for death or injury caused by my negligence, or for anything else the law doesn’t allow me to limit.",
		},
		{
			heading: "Results",
			body: "Your results depend on your training, sleep, food and body. I don’t guarantee a specific result.",
		},
		{
			heading: "Photos and videos",
			body: "I won’t film you or post your photos unless you’ve said yes in writing. You can change your mind at any time.",
		},
		{
			heading: "Respect",
			body: "Treat me, the staff and other people in the gym with respect, and I’ll do the same. I may stop training someone who is abusive or unsafe. I’d refund any sessions they’d paid for and not had.",
		},
		{
			heading: "Age",
			body: "You must be 18 or over to book. If you’re 16 or 17, a parent or guardian must agree in writing and make the payment, and your gym must allow it.",
		},
		{
			heading: "Your information",
			body: "How I collect, use and store your details is explained in the [privacy policy](/privacy).",
		},
		{
			heading: "Changes and law",
			body: "If I update these terms, the changes won’t affect sessions you’ve already paid for. These terms are governed by the law of England and Wales. Nothing here affects your legal rights as a consumer.",
		},
	],
};
