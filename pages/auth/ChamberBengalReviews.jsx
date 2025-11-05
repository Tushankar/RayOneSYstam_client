import React, { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Star } from "lucide-react";

const reviews = [
  {
    name: "St Johns Wort",
    date: "",
    text: "It helps with anxiety and depression. I have it really bad nowadays. My therapist wanted too put me on antidepressants and I decided to give this a try. I havent really had a negative/depressing thought since I started taking it.",
    meta: "image",
    image: null,
  },
  {
    name: "Linessa Brown",
    date: "Jul 10th, 2023",
    text: "",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response on Google",
    date: "Jul 8th, 2023",
    text: "Thanks, maybe it will be a great idea for you to leave a review, with your concerns why you rated us so poorly and we can see what is needed to be corrected to be better, Isn’t it so?",
    meta: "",
    image: null,
  },
  {
    name: "Ralph Curtis",
    date: "Jun 21st, 2023",
    text: "Ray has reasonable prices ,gives discounts and always gives knowledge on his products. Plus he is a cool dude to talk to.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Chris Garner",
    date: "Jun 18th, 2023",
    text: "I love this place. Good selection of stuff and owners very personable and knowledgeable. Highly Recommend",
    meta: "on Google",
    image: null,
  },
  {
    name: "Savannah Brock",
    date: "Jun 17th, 2023",
    text: "The sweetest man ! Helped me find prenatals for my specific needs and a detox for my daughter ! Even threw in some free stuff for me to try definitely coming back for all my needs !",
    meta: "on Google",
    image: null,
  },
  {
    name: "Roxie Rivera",
    date: "Apr 29th, 2023",
    text: "Very knowledgeable!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Steven Elliott",
    date: "Apr 17th, 2023",
    text: "By far one of the best store in this area. The customer service was so great! And this store has so much to offer, whatever you may need. I just walked in to see what the store was all about. We don't see a lot of herbal shop on this side of town, so I was super press to see what, a store like this offer. & boy was I surprise! Not only was I greeted as soon I walked in, but I was able to get great information on several items I was interested in getting. I definitely will be returning, love supporting local shops, especially one with phenomenal customer service like this one!",
    meta: "on Google",
    image: null,
  },
  {
    name: "James Mbah",
    date: "Jan 28th, 2023",
    text: "Rays Maximum Cardio is by far the best dietary supplement I have come across. You immediately feel the difference and the shift within once you begin to apply use. This product lives up to everything it states from energy, strength, mental clarity, stamina, immunity & muscle growth! Rays Maximum Cardio has truly helped to make me feel 10-15 yrs younger and even surprise & surpass physical limitations that were once a barrier for myself. I have been using Rays Maximum Cardio for about 3-4 yrs and as long as its available & I am alive, I will continue to use. I also have tried other Rays Healthy Living products such as teas, herbs, and bitters All have great quality, quantity, results, and price. Rays Healthy Living always comes through, I am truly a satisfied customer with the excellent service and products!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Justin Holt",
    date: "Nov 30th, 2022",
    text: "Sea moss gel on point!",
    meta: "on Google",
    image: null,
  },
  {
    name: "J Jeffery",
    date: "Nov 20th, 2022",
    text: "High quality products that work in a short period of time!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Crystal Goldring",
    date: "Nov 17th, 2022",
    text: "I visit Rays often and as much as possible!!! It is extremely important now to care for your inner self. Our immunity, organs and mental health need more than what a daily diet can provide. Our immunity, organs and mental health need more than what a daily diet can provide. I enjoy my visits immensely. I can definitively say, you will not find a business today like Rays. I recommend anyone to just visit, you will leave with a wealth of knowledge to construct a daily regimen that best works for you. Ray values customers and takes great pride in providing quality products.",
    meta: "on Google",
    image: null,
  },
  // Additional reviews provided by user
  {
    name: "Christina Numera-Segreti",
    date: "Oct 15th, 2022",
    text: "Love this store! Ray is full of knowledge and cares about every person that walks through the door. He attentively listens to what you have to say and then helps you to make the right purchase. Be sure to check out the store and get a fabulous personal experience!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Belinda Barber",
    date: "Oct 6th, 2022",
    text: "I absolutely love that Rays Healthy Living is located in my backyard (Prince Frederick). The store always has what I need and if not, the owner Mr. Ray will order it for me. His prices are reasonable and offers discounts. Hes knowledgeable and will gives samples without you making a purchase. Ray genuinely cares about the health of the community. Thank you Rays Healthy Living for bringing whole health and wellness to Calvert County. I dont have to leave out the county to purchase my health products anymore.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Jarmar Coates",
    date: "Aug 25th, 2022",
    text: "Thank you Ray for my sea moss",
    meta: "on Google",
    image: null,
  },
  {
    name: "Janice",
    date: "Aug 14th, 2022",
    text: "Ray is awesome and a very friendly guy! He knows his products! Every time I shop at his store, Im always learning something new from him of what certain herbal supplements can positively do for our body. I love how he shows me actual books on the information about certain herbs. I love that I always feel like Im getting an education as I shop! What I love that all his products is are natural. The best one Ive been taking is his Maximum Cardio and Ive noticed a huge difference! I noticed my moods have improved. I feel a lot more energized. I feel like I get more out of my work outs at gym when I do cardio. I noticed my appetite has changed as well where I dont find myself snacking a lot like I used too so its definitely helping with my weight loss journey since Im getting the proper vitamins that my body needs in order to function!! Im on my 3rd container so far and Im planning on buying more!!",
    meta: "on Google",
    image: null,
  },
  {
    name: "St Leonard Development",
    date: "Jul 31st, 2022",
    text: "this is a great local resource.",
    meta: "on Google",
    image: null,
  },
  {
    name: "jazzbystarlite",
    date: "Jul 26th, 2022",
    text: "I was looking for a all natural supplement that would give me an energy boost without fillers or additives. His recipe of Irish Moss is the answer. While his knowledge and genuine warmth are reasons enough to visit the store, the product are great and will not leave you disappointed. Allen B.",
    meta: "on Google",
    image: null,
  },
  {
    name: "sebrina singleton",
    date: "Jun 3rd, 2022",
    text: "Ive been ordering different supplements and Rays cardio for a while and they are all excellent products that I greatly recommend. The level of customer service and knowledge is impeccable Im truly satisfied with all recommendations given. A satisfied customer for life much continued success and blessings.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Deandre Boodhoo-Howard",
    date: "May 28th, 2022",
    text: "I highly recommend going to Rays Healthy Living. I had a chest injury that I was told would take 3 or more months to heal. Ray had giving me the remedy for a fast recovery. I astounded by the results. I wouldnt recommend going anywhere for vitamins and etc besides this place.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Miranda Paige Beauty",
    date: "May 14th, 2022",
    text: "So helpful, educational & friendly. Amazing service. I am Sad I had not visited this place sooner. Thank you!",
    meta: "on Google",
    image: null,
  },
  // New reviews added per user
  {
    name: "Barbara Butler",
    date: "May 11th, 2022",
    text: "Mr. Ray's knowledge, friendliness, wisdom and expertise is impeccable. He takes the time to explain thoroughly all the benefits of each product and has the books also. The store is well stocked with a variety of products to promote healthy living. I've purchased the sea moss, dandelion root tea, maximum cardio and the salmon fish powder 100% natural collagen and i'm feeling awesome! Thanks, Mr. Ray!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Mikki Ward",
    date: "Apr 9th, 2022",
    text: "If your health matters to you, Rays Healthy Living is where you want go! I visited several weeks ago wanting to find a weight loss regime, what I found was so much more. Mr. Ray explained how the body gain and retains weight. I never thought of the trace amounts of sugars and sodium in the so called healthy foods we purchase. Mr Ray promotes cooking foods and taking vitamins and minerals the body needs to sustain health. I purchased an array of items for my journey including, Rays Oregano oil and dandelion tea. By following a daily regime change has began. I started my journey weighing 245. Today, 2 weeks later Im at 242. Im so proud of the 3 pounds, for I know over time these extra pounds will not return! Consistency is the key for success! Thank you Mr. Ray! Ill be back to re-up in a few weeks",
    meta: "on Google",
    image: null,
  },
  {
    name: "Katrina Rice",
    date: "Feb 10th, 2022",
    text: "It amazes me how knowledgeable Ray is. He really take the time to explain every detail to you. His products are amazing. He gave several samples. Prices are VERY reasonable. Sea Moss is great. I will be handing over my paycheck next visit lol. Thanks Ray!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Anthony Feliz Moya",
    date: "Jan 12th, 2022",
    text: "Sea moss gel looks and taste great!!! Ray was very friendly and shared a lot of information with me on health. Will definitely be back to buy more.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Michelle Taylor",
    date: "Oct 6th, 2021",
    text: "Great energy, friendly service, very knowledgeable of products and their function. High quality products. I REALLY love this store!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Feb 17th, 2021",
    text: "I really enjoy sharing and passing on the results from others that uses my products. Thanks",
    meta: "on Google",
    image: null,
  },
  {
    name: "cake tv",
    date: "Aug 12th, 2021",
    text: "Best place ever ray is the men",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Feb 19th, 2021",
    text: "You are Awesome!!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Toni Gorman",
    date: "Jul 16th, 2021",
    text: "Quality products!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Feb 14th, 2021",
    text: "Thanks!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Xenia Bedminster",
    date: "Jul 15th, 2021",
    text: "",
    meta: "on Google",
    image: null,
  },
  {
    name: "claurice neal",
    date: "Jun 3rd, 2021",
    text: "",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Apr 11th, 2021",
    text: "Thanks!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Jacarah Harrod",
    date: "Mar 25th, 2021",
    text: "Visited for the first time, and I can honestly say he was amazing! Very knowledgeable & amazingly helpful. I would most definitely recommend his establishment to anyone looking to improve their lifestyle & maintain a healthy lifestyle.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Oct 5th, 2021",
    text: "I just like sharing what helped me and my passed experience I had with others, Thanks.",
    meta: "on Google",
    image: null,
  },
  // More reviews added per user
  {
    name: "Tiauna Quarles",
    date: "Feb 3rd, 2021",
    text: "Asked what the flowers were for while walking in a restaurant beside his shop. I said for my mothers memorial service. He stated, in front of my whole family, if I shopped at his vitamin store next door, maybe I wouldnt be attending any more funerals.\n\nI recommend Rays to anybody looking to change your lifestyle for the better, whether that be detoxing, boosting your immune system etc. Mr. Ray really cares about his customers, and thats rare! Go shop with him, you wont be disappointed.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Aug 18th, 2021",
    text: "Thanks, I appreciate your recommendation.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Lauren Sakin",
    date: "Jan 28th, 2021",
    text: "",
    meta: "on Google",
    image: null,
  },
  {
    name: "Nando Frank",
    date: "Nov 19th, 2020",
    text: "",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Feb 5th, 2021",
    text: "Thank You!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Erin Knowles",
    date: "Nov 14th, 2020",
    text: "Great store with knowledgeable friendly staff!!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "May 11th, 2021",
    text: "Thanks",
    meta: "on Google",
    image: null,
  },
  {
    name: "shawn pratt",
    date: "Sep 13th, 2020",
    text: "It's awesome he knows the stuff you need some stuff you need vitamins you need CBD oils and creams the help of back pain he has a very good store",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Oct 15th, 2021",
    text: "I really enjoy sharing and passing on the results from others that uses my products. Thanks",
    meta: "on Google",
    image: null,
  },
  {
    name: "Stacey Savoy",
    date: "Jun 17th, 2020",
    text: "I went in with a lot of questions, he answered every question. Very friendly, even give samples to test before you buy. Will be returning.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Sep 21st, 2021",
    text: "I really enjoy sharing and passing on the results from others that uses my products. Thanks",
    meta: "on Google",
    image: null,
  },
  {
    name: "Albert Nelson",
    date: "Apr 5th, 2020",
    text: "Ray knows his stuff.. very helpful and knowledgeable. He stands by his products so much that he had given me a free sample. I will definatly be returning.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Sep 29th, 2021",
    text: "I really enjoy sharing and passing on the results from others that uses my products. Thanks",
    meta: "on Google",
    image: null,
  },
  {
    name: "david fegan",
    date: "Feb 29th, 2020",
    text: "Great place, highly recommend.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Sep 8th, 2021",
    text: "Greatly appreciated",
    meta: "on Google",
    image: null,
  },
  {
    name: "Caleb Fry",
    date: "Dec 15th, 2019",
    text: "This man went far out of his way to help me detoxify my body and gave me new insights on how to do it effectively. He understands functional medicine enough to explain it simply and provides what you need in order to heal yourself. He deserves your business",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Aug 19th, 2021",
    text: "Thanks!, I really enjoy sharing and passing on the results from others that uses my products.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Anonymous",
    date: "",
    text: "The owner is very nice and patient. I went in with questions he answered all of them and more. He even gave me information on the product. I will be back again.",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Mar 8th, 2021",
    text: "I really enjoy sharing and passing on the results from others that uses my products. Thanks",
    meta: "on Google",
    image: null,
  },
  {
    name: "Lisa Hogue",
    date: "May 11th, 2019",
    text: "Great place, wide selection and helpful friendly staff!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Business Response",
    date: "Jan 31st, 2021",
    text: "Thanks Lisa!",
    meta: "on Google",
    image: null,
  },
  {
    name: "Rayman Khan",
    date: "Apr 14th, 2019",
    text: "NATURAL SAFE & EFFECTIVE REMEDIES, EVERYDAY KEYS TO LIFE TIME VITALITY AND WELL-BEING",
    meta: "on Google",
    image: null,
  },
];

export default function ChamberBengalReviews() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6; // items per page - changeable
  const listRef = useRef(null);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(reviews.length / pageSize)),
    []
  );

  const pagedReviews = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return reviews.slice(start, start + pageSize);
  }, [currentPage]);

  useEffect(() => {
    // scroll the reviews container into view when page changes
    if (listRef.current) {
      listRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentPage]);

  return (
    <div className="min-h-screen bg-[#111111] text-white py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">
            Bengal of Chambers - All Reviews
          </h1>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-gray-800 rounded-xl text-sm"
          >
            Back
          </button>
        </div>

        <div ref={listRef} className="space-y-6">
          {pagedReviews.map((r, idx) => (
            <div
              key={idx}
              className="bg-gray-900/60 p-6 rounded-2xl border border-gray-700"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center text-xl font-bold">
                  {r.image ? (
                    <img
                      src={r.image}
                      alt={r.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    r.name.charAt(0)
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">
                        {r.name}{" "}
                        <span className="text-sm text-gray-400">{r.meta}</span>
                      </div>
                      <div className="text-xs text-gray-400">{r.date}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-yellow-400" />
                      ))}
                    </div>
                  </div>

                  <p className="text-gray-200 mt-3 whitespace-pre-line">
                    {r.text}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination controls */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-2 bg-gray-800 rounded-md disabled:opacity-50"
          >
            Prev
          </button>

          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-2 rounded-md ${
                  currentPage === i + 1
                    ? "bg-amber-500 text-black"
                    : "bg-gray-800"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-2 bg-gray-800 rounded-md disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
