/** Page wording, taken from imcgreenock.co.uk with spelling and layout tidied. Markdown is supported. */
export type Page = { title: string; intro?: string; body: string };

export const pages: Record<string, Page> = {
  mosque: {
    title: "Our mosque",
    intro:
      "The management of Inverclyde Muslim Centre works tirelessly to enhance and develop the centre, serving the needs of the local community while continuously improving its facilities and infrastructure.",
    body: `Through dedicated effort and careful planning, they strive to ensure the centre remains presentable, welcoming, and accessible to all, providing a positive environment that supports worship, community engagement, and social development.

Promoting Islamic values through education, events, and community activities.`,
  },
  "current-mosque": { title: "Current mosque", intro: "Our place of worship at 9 Laird Street, Greenock.", body: "" },
  "future-mosque": {
    title: "Future mosque",
    intro: "The centre is now raising funds for a new building. These images show the design concepts for the project.",
    body: "",
  },
  "old-building": { title: "Old building", body: "" },
  services: {
    title: "Our services",
    intro:
      "IMC Mosque is a welcoming place of worship and community for people of all backgrounds. We provide space for daily prayers, Jumu’ah, learning, and community activities, fostering faith, unity, and understanding across Inverclyde.",
    body: `## Funeral services

Please [contact the centre](/contact) for guidance on funeral arrangements. Greenock Cemetery now has [a dedicated Muslim burial area](/muslim-burial-area).`,
  },
  "children-classes": {
    title: "Children’s classes",
    intro:
      "Nurturing young minds with quality Islamic education in a supportive and disciplined environment.",
    body: `We are pleased to offer regular children’s classes conducted under the supervision of Mufti Bilal, ensuring authentic guidance and moral development.

## Class schedule

Monday to Friday, 5:00 PM to 7:00 PM

## Who can join

Our classes are open to both boys and girls, with appropriate arrangements to maintain comfort, discipline, and Islamic values.

## Why choose IMC

- Experienced and knowledgeable supervision
- Focus on Islamic learning and character building
- Safe and respectful learning environment
- Consistent weekday schedule for better learning continuity

## Admissions and information

Parents and guardians interested in enrolling their children or learning more about the programme are encouraged to [contact IMC management](/contact) for complete details regarding admissions, curriculum, and guidelines.

## Our Imam Bilal

Our young children are learning to read and recite prayers beautifully through the tilawat of our Imam Bilal. This is helping them build strong pronunciation, confidence, and a deep love for the Qur’an from an early age.`,
  },
  "sport-activities": {
    title: "IMC Youth Club",
    intro:
      "A weekly Youth Club providing a safe, fun, and engaging environment for young people.",
    body: `The Youth Club takes place every Wednesday, giving young people the opportunity to relax, socialise, and build positive friendships within the community.

## Our youth playroom includes

- Table tennis
- Pool table
- Foosball table
- Air hockey
- PlayStation and other games`,
  },
  "food-programmes": {
    title: "Food programmes",
    intro: "IMC is committed to serving and supporting the community through regular food assistance initiatives.",
    body: `During the holy month of Ramadan, IMC organises daily iftar meals, bringing together people from diverse nationalities, cultures, and backgrounds to break their fast in a spirit of unity and compassion. These gatherings not only provide nourishing, freshly cooked food but also create a sense of belonging and togetherness within the community.

Beyond Ramadan, IMC continues its humanitarian efforts by providing cooked meals to refugees and vulnerable individuals from time to time. These initiatives aim to support those facing hardship, food insecurity, and displacement, ensuring that no one in the community is left without care and dignity.

Through these ongoing efforts, IMC strives to promote generosity, inclusion, and social responsibility while strengthening community bonds.`,
  },
  "community-program": {
    title: "Community programme",
    intro: "Bringing people together in a friendly and welcoming environment.",
    body: `Inverclyde Muslim Centre runs a range of community programmes and arranges activities from time to time. These programmes help individuals meet one another, understand different values and cultures, and make new friends while strengthening community relations.`,
  },
  "islamic-festival": {
    title: "Islamic festivals",
    body: `Inverclyde Muslim Centre organises Islamic festivals where members of the local community are welcomed into the Centre to meet, connect, and learn about one another. These celebrations include major Islamic occasions such as Eid ul Fitr and Eid ul Adha, fostering understanding, togetherness, and community spirit.`,
  },
  "local-authorities": {
    title: "Working with local authorities",
    body: `Inverclyde Muslim Centre is proud to work closely with local authorities, Police Scotland, councillors, MPs, and MSPs to discuss community issues and seek their guidance. Together, we aim to improve cooperation with all communities and continue building Inverclyde as a strong, inclusive, and multicultural society.

[Contact us](/contact)`,
  },
  "muslim-burial-area": {
    title: "A Muslim burial area in Greenock",
    intro: "The community asked for a place to bury its loved ones close to home. Greenock Cemetery now has one.",
    body: `## A need close to home

Muslim funerals call for a burial space of their own, and Inverclyde did not have one. Families who wanted a traditional burial had to travel to Glasgow. In 2024 the centre’s committee asked Inverclyde Council to set land aside, so that people could be laid to rest in the place where they had lived.

## The burial area opens

That request has been answered. There is now a dedicated Muslim burial area in Greenock Cemetery, and the first funeral took place there in December 2026. When the centre shared the news that it was ready to use, only a little work remained on the drainage and headstone.

The centre thanks Martin McCluskey MP, Provost Drew McKenzie and Inverclyde Council for their support in securing and creating it, and everyone in the community who helped.`,
  },
  "about-us": {
    title: "Our story and community bonds",
    body: `The Muslim community in Inverclyde began to grow from 2010, with many Muslims coming to the area for work and business. At that time, there was no local prayer facility, and the nearest Islamic centre was in Glasgow, around 23 miles away.

To support the community, Friday (Jumu’ah) prayers were first arranged above the Gift Centre shop. When the shop closed, Mohammed Akhtar continued to support the community by arranging Friday prayers above his shop, allowing local Muslims to pray together.

From 2015 onwards, Inverclyde, especially Greenock, welcomed many Syrian and Afghan refugees. The Muslim community worked closely with these families to support their religious and community needs and help them settle into their new lives.

In 2018, Mohammed Akhtar, founder of **Inverclyde Muslim Centre**, worked with local businessmen and community members to formally establish the centre as a place of worship and community support.

Today, the Inverclyde Muslim Centre serves many different nationalities and is run entirely by volunteers. The centre provides a space for prayer, learning, and community activities.

The doors of Inverclyde Muslim Centre are open to all. We welcome people of all backgrounds and faiths, including schools, local organisations, and individuals who wish to learn more about Islam. The centre continues to play an important role in supporting the Muslim community and promoting understanding across Inverclyde.`,
  },
  "official-imc-volunteering": {
    title: "Volunteer with IMC",
    intro: "If you are interested and have time to give, please complete the form below. Brothers and sisters welcome.",
    body: `If there are other expertise or types of voluntary support you can offer, please also get in touch. You may opt out at any time if your circumstances change.

May Allah swt accept everyone’s efforts and reward you with every footstep you take in this path (Ameen).`,
  },
  "privacy-policy": {
    title: "Privacy policy",
    intro: "Islamic Management Committee (IMC)",
    body: `## 1. Introduction

The Management Committee (IMC) is committed to protecting your privacy. This Privacy Policy explains how we collect, use, store, and protect your personal data in accordance with the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.

## 2. Who we are

IMC is the data controller for the personal data we collect and process. For any queries regarding this policy, please contact us at [inverclydemuslimcentre@gmail.com](mailto:inverclydemuslimcentre@gmail.com).

## 3. What personal data we collect

We may collect and process the following personal data:

- Name and contact details (e.g. phone number, email address)
- Membership or attendance records
- Donation and Gift Aid information
- Education or service-related records
- CCTV footage (where applicable, for security purposes)

## 4. How we use your personal data

We use personal data to:

- Manage membership, activities, and services
- Communicate news, events, and announcements
- Administer donations and Gift Aid
- Provide religious, educational, and community services
- Meet legal and regulatory obligations
- Ensure the safety and security of our premises

## 5. Legal basis for processing

We process personal data based on one or more of the following:

- Your consent
- Legal obligations (e.g. Gift Aid, employment law)
- Legitimate interests of IMC as a not-for-profit religious organisation
- Activities carried out in connection with our religious purposes

## 6. Sharing your data

Your personal data is treated as confidential and will not be shared except:

- Where required by law (e.g. law enforcement or regulators)
- With trusted service providers (such as secure IT or cloud services)
- With your explicit consent

## 7. How long we keep your data

We keep personal data only for as long as necessary:

- Membership data: while you remain involved with IMC
- Donation and financial records: as required by law
- Education records: while services are being provided or fees are outstanding

## 8. Your rights

Under data protection law, you have the right to:

- Access your personal data
- Request correction of inaccurate data
- Request deletion of your data
- Withdraw consent at any time
- Restrict or object to processing
- Lodge a complaint with the Information Commissioner’s Office (ICO)

## 9. Contact and complaints

To exercise your rights or raise concerns, please contact IMC at the details above. You may also contact the Information Commissioner’s Office (ICO) via [www.ico.org.uk](https://www.ico.org.uk).`,
  },
};

/** Videos and photos from the day of the funeral. Files are in public/media/dr-zaki-funeral. */
export const funeral = {
  title: "The day of the funeral",
  cemetery: "The community came together at Greenock Cemetery to lay Dr Yaqub Zaki to rest.",
  cemeteryVideos: [
    ["hearse", "The hearse at the cemetery"],
    ["coffin", "Carrying the coffin"],
    ["graveside", "Mourners at the graveside"],
    ["burial", "Filling the grave"],
    ["flowers", "Prayers at the grave"],
  ],
  flowersPhoto: "Planting flowers on the grave",
  centreTitle: "At the centre",
  centre: "People read the Qur’an together and shared a meal.",
  centreVideos: [
    ["quran", "Reading the Qur’an"],
    ["meal", "Sharing a meal"],
  ],
} as const;

export const burialStory = {
  title: "Our community has its own burial area",
  summary:
    "Greenock Cemetery now has a dedicated Muslim burial area. Dr Yaqub Zaki, known as Greenock’s first Muslim, was the first to be laid to rest there.",
  link: "Read the story",
  message: "It’s such a relief to know we have a place ready for our family if we ever need it. May Allah protect us all and grant us peace.",
  messageFrom: "From the message shared with our community",
  photoCaption: "Preparing the burial area",
  portrait: "/media/muslim-burial-area/dr-yaqub-zaki.webp",
  name: "Dr Yaqub Zaki",
  years: "1934 to 2026",
  life: `Dr Yaqub Zaki was born James Dickie in 1934. He embraced Islam in 1950, while still a teenager, and is remembered as the first Muslim in Greenock.

He became a scholar of Islamic architecture, theology and the history of Muslim Spain. He lectured in Islamic studies at Lancaster University, was a visiting lecturer at Harvard, and spoke Arabic, Spanish and Portuguese.

Later in life he returned to Greenock and worked with Inverclyde Muslim Centre. Local Islamic faith leaders looked after him in his last years. He had no known surviving relatives, so the centre arranged his funeral according to the wishes he had shared with us.

The first Muslim in Greenock became the first person laid to rest in its Muslim burial area. May Allah have mercy on him and grant him Jannah. Ameen.`,
  sources: [
    ["Greenock Telegraph, 29 December 2026", "https://www.greenocktelegraph.co.uk/news/26841726.greenocks-first-muslim-buried-new-burial-area/"],
    ["Crescent International, 30 December 2026", "https://crescentinternational.substack.com/p/dr-yaqub-zaki-former-contributor"],
  ],
};

export const values = [
  ["Professionalism", "We strive to do our best in everything. The centre management works to keep the centre welcoming, safe, and well-run."],
  ["Diversity", "We represent and serve everyone in the community. Women, young people, and people from all backgrounds are encouraged to take part and help shape the centre."],
  ["Education", "We aim to be a centre of Islamic knowledge. Our experienced Imams provide learning for all ages, from children to the elderly."],
  ["Services", "We help those in need, care for the elderly, support mothers with young children, and create fun and inspiring activities for young people."],
  ["Maintenance", "We take care of the centre. Cleanliness, safety, and building improvements are always a priority, with professional guidance when needed."],
  ["Engagement", "We are active in the local and wider community. We encourage volunteering, cooperation, and helping one another to build a stronger, more connected community."],
];

export const ramadanUpdate = {
  title: "2026 Ramadan update",
  summary:
    "Alhamdulillah, this Ramadan IMC was blessed to serve Iftar meals to 60–80 people daily.",
  body: `Assalamu Alaikum dear brothers and sisters!

Alhamdulillah, this Ramadan IMC was blessed to serve Iftar meals to 60–80 people daily. May Allah shower His mercy and blessings on everyone who participated in Iftar, their families, and our amazing volunteers.

May Allah give a big reward for everyone’s contribution, effort, and generosity. It is because of you that this blessed month was made so special.

We are also grateful that our efforts were recognised by:

- MP Martin McCluskey, who sent a Ramadan greeting acknowledging IMC’s work.
- Prime Minister Keir Starmer, who also sent a Ramadan greeting letter.

JazakAllahu Khair`,
};
