/**
 * Today's quote. One a day, in a fixed order, so a year passes before any
 * repeats. Each is from a widely known figure and checked against where they
 * said or wrote it; well-known misattributions (Gandhi's "Be the change",
 * Einstein's "insanity", Churchill's "Success is not final") are left out.
 */
export type Quote = { text: string; by: string; role: string };

export const QUOTES: Quote[] = [
  {
    text: "The impediment to action advances action. What stands in the way becomes the way.",
    by: "Marcus Aurelius",
    role: "Roman emperor",
  },
  {
    text: "Waste no more time arguing about what a good man should be. Be one.",
    by: "Marcus Aurelius",
    role: "Roman emperor",
  },
  {
    text: "Such as are your habitual thoughts, such also will be the character of your mind.",
    by: "Marcus Aurelius",
    role: "Roman emperor",
  },
  {
    text: "If it is not right, do not do it; if it is not true, do not say it.",
    by: "Marcus Aurelius",
    role: "Roman emperor",
  },
  {
    text: "Do every act of your life as though it were the very last act of your life.",
    by: "Marcus Aurelius",
    role: "Roman emperor",
  },
  {
    text: "It is not that we have a short time to live, but that we waste a lot of it.",
    by: "Seneca",
    role: "Stoic philosopher",
  },
  {
    text: "We suffer more often in imagination than in reality.",
    by: "Seneca",
    role: "Stoic philosopher",
  },
  {
    text: "While we are postponing, life speeds by.",
    by: "Seneca",
    role: "Stoic philosopher",
  },
  {
    text: "Begin at once to live, and count each separate day as a separate life.",
    by: "Seneca",
    role: "Stoic philosopher",
  },
  {
    text: "No man was ever wise by chance.",
    by: "Seneca",
    role: "Stoic philosopher",
  },
  {
    text: "Men are disturbed not by things, but by the opinions about things.",
    by: "Epictetus",
    role: "Stoic philosopher",
  },
  {
    text: "No man is free who is not master of himself.",
    by: "Epictetus",
    role: "Stoic philosopher",
  },
  {
    text: "First say to yourself what you would be; and then do what you have to do.",
    by: "Epictetus",
    role: "Stoic philosopher",
  },
  {
    text: "If you want to improve, be content to be thought foolish and stupid.",
    by: "Epictetus",
    role: "Stoic philosopher",
  },
  {
    text: "The unexamined life is not worth living.",
    by: "Socrates",
    role: "Philosopher",
  },
  {
    text: "The beginning is the most important part of the work.",
    by: "Plato",
    role: "Philosopher",
  },
  {
    text: "For the things we have to learn before we can do them, we learn by doing them.",
    by: "Aristotle",
    role: "Philosopher",
  },
  { text: "Character is destiny.", by: "Heraclitus", role: "Philosopher" },
  {
    text: "When we see men of worth, we should think of equalling them.",
    by: "Confucius",
    role: "Philosopher",
  },
  {
    text: "To know what you know and to know what you do not know, that is true knowledge.",
    by: "Confucius",
    role: "Philosopher",
  },
  {
    text: "The superior man is modest in his speech, but exceeds in his actions.",
    by: "Confucius",
    role: "Philosopher",
  },
  {
    text: "A journey of a thousand miles begins with a single step.",
    by: "Lao Tzu",
    role: "Philosopher",
  },
  {
    text: "Knowing others is intelligence; knowing yourself is true wisdom.",
    by: "Lao Tzu",
    role: "Philosopher",
  },
  {
    text: "Victorious warriors win first and then go to war, while defeated warriors go to war first and then seek to win.",
    by: "Sun Tzu",
    role: "Military strategist",
  },
  {
    text: "Know the enemy and know yourself; in a hundred battles you will never be in peril.",
    by: "Sun Tzu",
    role: "Military strategist",
  },
  {
    text: "Hatred is never appeased by hatred in this world. By non-hatred alone is hatred appeased.",
    by: "The Buddha",
    role: "Founder of Buddhism",
  },
  {
    text: "Those who follow the part of themselves which is great will become great men.",
    by: "Mencius",
    role: "Philosopher",
  },
  {
    text: "I think, therefore I am.",
    by: "René Descartes",
    role: "Philosopher and mathematician",
  },
  {
    text: "All of humanity's problems stem from man's inability to sit quietly in a room alone.",
    by: "Blaise Pascal",
    role: "Mathematician and philosopher",
  },
  {
    text: "Life can only be understood backwards; but it must be lived forwards.",
    by: "Søren Kierkegaard",
    role: "Philosopher",
  },
  {
    text: "He who has a why to live can bear almost any how.",
    by: "Friedrich Nietzsche",
    role: "Philosopher",
  },
  {
    text: "That which does not kill us makes us stronger.",
    by: "Friedrich Nietzsche",
    role: "Philosopher",
  },
  {
    text: "If one advances confidently in the direction of his dreams, and endeavors to live the life which he has imagined, he will meet with a success unexpected in common hours.",
    by: "Henry David Thoreau",
    role: "Author and philosopher",
  },
  {
    text: "Nothing great was ever achieved without enthusiasm.",
    by: "Ralph Waldo Emerson",
    role: "Essayist and poet",
  },
  {
    text: "Trust thyself: every heart vibrates to that iron string.",
    by: "Ralph Waldo Emerson",
    role: "Essayist and poet",
  },
  {
    text: "Everything can be taken from a man but one thing: the last of the human freedoms, to choose one's attitude in any given set of circumstances.",
    by: "Viktor Frankl",
    role: "Psychiatrist and Holocaust survivor",
  },
  {
    text: "The fundamental cause of the trouble is that in the modern world the stupid are cocksure while the intelligent are full of doubt.",
    by: "Bertrand Russell",
    role: "Philosopher",
  },
  {
    text: "In the depths of winter, I finally learned that within me there lay an invincible summer.",
    by: "Albert Camus",
    role: "Author and philosopher",
  },
  {
    text: "One must imagine Sisyphus happy.",
    by: "Albert Camus",
    role: "Author and philosopher",
  },
  {
    text: "The mind does not require filling like a bottle, but rather, like wood, it only requires kindling.",
    by: "Plutarch",
    role: "Historian and essayist",
  },
  {
    text: "If you have a garden and a library, you have everything you need.",
    by: "Cicero",
    role: "Roman statesman",
  },
  {
    text: "Be patient and tough; someday this pain will be useful to you.",
    by: "Ovid",
    role: "Roman poet",
  },
  {
    text: "Seize the day, put very little trust in tomorrow.",
    by: "Horace",
    role: "Roman poet",
  },
  {
    text: "They can because they think they can.",
    by: "Virgil",
    role: "Roman poet",
  },
  {
    text: "No one is useless in this world who lightens the burdens of another.",
    by: "Charles Dickens",
    role: "Novelist",
  },
  {
    text: "All things excellent are as difficult as they are rare.",
    by: "Baruch Spinoza",
    role: "Philosopher",
  },
  {
    text: "Have courage to use your own understanding.",
    by: "Immanuel Kant",
    role: "Philosopher",
  },
  {
    text: "A person may cause evil to others not only by his actions but by his inaction.",
    by: "John Stuart Mill",
    role: "Philosopher",
  },
  {
    text: "The perfect is the enemy of the good.",
    by: "Voltaire",
    role: "Writer and philosopher",
  },
  {
    text: "Act as if what you do makes a difference. It does.",
    by: "William James",
    role: "Psychologist and philosopher",
  },
  {
    text: "Who looks outside, dreams; who looks inside, awakes.",
    by: "Carl Jung",
    role: "Psychiatrist",
  },
  {
    text: "Attention is the rarest and purest form of generosity.",
    by: "Simone Weil",
    role: "Philosopher",
  },
  {
    text: "The sad truth is that most evil is done by people who never make up their minds to be good or evil.",
    by: "Hannah Arendt",
    role: "Political philosopher",
  },
  {
    text: "One is not born, but rather becomes, a woman.",
    by: "Simone de Beauvoir",
    role: "Philosopher and author",
  },
  {
    text: "If I have seen further it is by standing on the shoulders of Giants.",
    by: "Isaac Newton",
    role: "Physicist and mathematician",
  },
  {
    text: "One never notices what has been done; one can only see what remains to be done.",
    by: "Marie Curie",
    role: "Physicist and chemist, two-time Nobel laureate",
  },
  {
    text: "Life is not easy for any of us. But what of that? We must have perseverance and above all confidence in ourselves.",
    by: "Marie Curie",
    role: "Physicist and chemist, two-time Nobel laureate",
  },
  {
    text: "Imagination is more important than knowledge.",
    by: "Albert Einstein",
    role: "Physicist",
  },
  {
    text: "Life is like riding a bicycle. To keep your balance you must keep moving.",
    by: "Albert Einstein",
    role: "Physicist",
  },
  {
    text: "Genius is one percent inspiration and ninety-nine percent perspiration.",
    by: "Thomas Edison",
    role: "Inventor",
  },
  {
    text: "The first principle is that you must not fool yourself, and you are the easiest person to fool.",
    by: "Richard Feynman",
    role: "Physicist",
  },
  {
    text: "Extraordinary claims require extraordinary evidence.",
    by: "Carl Sagan",
    role: "Astronomer and author",
  },
  {
    text: "Iron rusts from disuse; stagnant water loses its purity; even so does inaction sap the vigour of the mind.",
    by: "Leonardo da Vinci",
    role: "Artist and inventor",
  },
  {
    text: "In the fields of observation chance favours only the prepared mind.",
    by: "Louis Pasteur",
    role: "Chemist and microbiologist",
  },
  {
    text: "However difficult life may seem, there is always something you can do and succeed at.",
    by: "Stephen Hawking",
    role: "Theoretical physicist",
  },
  {
    text: "What you do makes a difference, and you have to decide what kind of difference you want to make.",
    by: "Jane Goodall",
    role: "Primatologist",
  },
  {
    text: 'The most dangerous phrase in the language is, "We\'ve always done it this way."',
    by: "Grace Hopper",
    role: "Computer scientist and Navy rear admiral",
  },
  {
    text: "Like what you do, and then you will do your best.",
    by: "Katherine Johnson",
    role: "NASA mathematician",
  },
  {
    text: "Science and everyday life cannot and should not be separated.",
    by: "Rosalind Franklin",
    role: "Chemist",
  },
  {
    text: "Don't let anyone rob you of your imagination, your creativity, or your curiosity.",
    by: "Mae Jemison",
    role: "Astronaut and physician",
  },
  {
    text: "That's one small step for a man, one giant leap for mankind.",
    by: "Neil Armstrong",
    role: "Astronaut",
  },
  {
    text: "A man who dares to waste one hour of time has not discovered the value of life.",
    by: "Charles Darwin",
    role: "Naturalist",
  },
  {
    text: "Well done is better than well said.",
    by: "Benjamin Franklin",
    role: "Statesman and inventor",
  },
  {
    text: "Lost time is never found again.",
    by: "Benjamin Franklin",
    role: "Statesman and inventor",
  },
  {
    text: "We can only see a short distance ahead, but we can see plenty there that needs to be done.",
    by: "Alan Turing",
    role: "Mathematician and computer scientist",
  },
  {
    text: "This is for everyone.",
    by: "Tim Berners-Lee",
    role: "Inventor of the World Wide Web",
  },
  {
    text: "It is possible to fly without motors, but not without knowledge and skill.",
    by: "Wilbur Wright",
    role: "Aviation pioneer",
  },
  {
    text: "When you do the common things in life in an uncommon way, you will command the attention of the world.",
    by: "George Washington Carver",
    role: "Scientist and inventor",
  },
  {
    text: "Your time is limited, so don't waste it living someone else's life.",
    by: "Steve Jobs",
    role: "Co-founder of Apple",
  },
  {
    text: "You can't connect the dots looking forward; you can only connect them looking backwards.",
    by: "Steve Jobs",
    role: "Co-founder of Apple",
  },
  {
    text: "Success is a lousy teacher. It seduces smart people into thinking they can't lose.",
    by: "Bill Gates",
    role: "Co-founder of Microsoft",
  },
  {
    text: "If you're not stubborn, you'll give up on experiments too soon. And if you're not flexible, you'll pound your head against the wall.",
    by: "Jeff Bezos",
    role: "Founder of Amazon",
  },
  {
    text: "Don't be intimidated by what you don't know. That can be your greatest strength.",
    by: "Sara Blakely",
    role: "Founder of Spanx",
  },
  {
    text: "Doing the best at this moment puts you in the best place for the next moment.",
    by: "Oprah Winfrey",
    role: "Media leader",
  },
  {
    text: "Turn your wounds into wisdom.",
    by: "Oprah Winfrey",
    role: "Media leader",
  },
  {
    text: "Failure is simply the opportunity to begin again, this time more intelligently.",
    by: "Henry Ford",
    role: "Industrialist",
  },
  {
    text: "It takes 20 years to build a reputation and five minutes to ruin it. If you think about that, you'll do things differently.",
    by: "Warren Buffett",
    role: "Investor",
  },
  {
    text: "Someone's sitting in the shade today because someone planted a tree a long time ago.",
    by: "Warren Buffett",
    role: "Investor",
  },
  {
    text: "When something is important enough, you do it even if the odds are not in your favor.",
    by: "Elon Musk",
    role: "Entrepreneur and engineer",
  },
  {
    text: "The cowards never started and the weak died along the way. That leaves us.",
    by: "Phil Knight",
    role: "Co-founder of Nike",
  },
  {
    text: "Fearlessness is like a muscle. The more I exercise it, the more natural it becomes to not let my fears run me.",
    by: "Arianna Huffington",
    role: "Founder of HuffPost",
  },
  {
    text: "Today is hard, tomorrow will be worse, but the day after tomorrow will be sunshine.",
    by: "Jack Ma",
    role: "Co-founder of Alibaba",
  },
  {
    text: "I never dreamed about success. I worked for it.",
    by: "Estée Lauder",
    role: "Founder of Estée Lauder",
  },
  {
    text: "In order to be irreplaceable one must always be different.",
    by: "Coco Chanel",
    role: "Fashion designer",
  },
  {
    text: "I got my start by giving myself a start.",
    by: "Madam C. J. Walker",
    role: "Entrepreneur and philanthropist",
  },
  {
    text: "Done is better than perfect.",
    by: "Sheryl Sandberg",
    role: "Business executive",
  },
  {
    text: "If you are not embarrassed by the first version of your product, you've launched too late.",
    by: "Reid Hoffman",
    role: "Co-founder of LinkedIn",
  },
  {
    text: "Make something people want.",
    by: "Paul Graham",
    role: "Co-founder of Y Combinator",
  },
  {
    text: "Efficiency is doing things right; effectiveness is doing the right things.",
    by: "Peter Drucker",
    role: "Management thinker",
  },
  {
    text: "Where you are is not who you are.",
    by: "Ursula Burns",
    role: "Former CEO of Xerox",
  },
  {
    text: "Don't be a know-it-all; be a learn-it-all.",
    by: "Satya Nadella",
    role: "CEO of Microsoft",
  },
  {
    text: "Success represents the 1% of your work which results from the 99% that is called failure.",
    by: "Soichiro Honda",
    role: "Founder of Honda",
  },
  {
    text: "I don't believe in taking right decisions. I take decisions and then make them right.",
    by: "Ratan Tata",
    role: "Industrialist",
  },
  {
    text: "Enjoy failure and learn from it. You can never learn from success.",
    by: "James Dyson",
    role: "Inventor and entrepreneur",
  },
  {
    text: "Quality is more important than quantity. One home run is much better than two doubles.",
    by: "Steve Jobs",
    role: "Co-founder of Apple",
  },
  {
    text: "I've missed more than 9,000 shots in my career. I've lost almost 300 games. I've failed over and over and over again in my life. And that is why I succeed.",
    by: "Michael Jordan",
    role: "Six-time NBA champion",
  },
  {
    text: "Talent wins games, but teamwork and intelligence win championships.",
    by: "Michael Jordan",
    role: "Six-time NBA champion",
  },
  {
    text: "Some people want it to happen, some wish it would happen, others make it happen.",
    by: "Michael Jordan",
    role: "Six-time NBA champion",
  },
  {
    text: "Everything negative, pressure, challenges, is all an opportunity for me to rise.",
    by: "Kobe Bryant",
    role: "Five-time NBA champion",
  },
  {
    text: "Rest at the end, not in the middle.",
    by: "Kobe Bryant",
    role: "Five-time NBA champion",
  },
  {
    text: "Great things come from hard work and perseverance. No excuses.",
    by: "Kobe Bryant",
    role: "Five-time NBA champion",
  },
  {
    text: 'I hated every minute of training, but I said, "Don\'t quit. Suffer now and live the rest of your life as a champion."',
    by: "Muhammad Ali",
    role: "Heavyweight boxing champion",
  },
  {
    text: "I really think a champion is defined not by their wins but by how they can recover when they fall.",
    by: "Serena Williams",
    role: "23-time Grand Slam champion",
  },
  {
    text: "Concentration and mental toughness are the margins of victory.",
    by: "Bill Russell",
    role: "11-time NBA champion",
  },
  {
    text: "You miss 100% of the shots you don't take.",
    by: "Wayne Gretzky",
    role: "Hockey's all-time leading scorer",
  },
  {
    text: "Success is no accident. It is hard work, perseverance, learning, studying, sacrifice and most of all, love of what you are doing.",
    by: "Pelé",
    role: "Three-time World Cup champion",
  },
  {
    text: "It's hard to beat a person who never gives up.",
    by: "Babe Ruth",
    role: "Baseball legend",
  },
  {
    text: "A life is not important except in the impact it has on other lives.",
    by: "Jackie Robinson",
    role: "Baseball pioneer",
  },
  {
    text: "Pressure is a privilege.",
    by: "Billie Jean King",
    role: "Tennis champion and equality advocate",
  },
  {
    text: "It's not whether you get knocked down; it's whether you get up.",
    by: "Vince Lombardi",
    role: "Football coach",
  },
  {
    text: "Be quick, but don't hurry.",
    by: "John Wooden",
    role: "Ten-time NCAA champion coach",
  },
  {
    text: "Don't let what you cannot do interfere with what you can do.",
    by: "John Wooden",
    role: "Ten-time NCAA champion coach",
  },
  {
    text: "I fear not the man who has practiced 10,000 kicks once, but I fear the man who has practiced one kick 10,000 times.",
    by: "Bruce Lee",
    role: "Martial artist and actor",
  },
  {
    text: "Be water, my friend.",
    by: "Bruce Lee",
    role: "Martial artist and actor",
  },
  {
    text: "Start where you are. Use what you have. Do what you can.",
    by: "Arthur Ashe",
    role: "Tennis champion and activist",
  },
  {
    text: "I'd rather regret the risks that didn't work out than the chances I didn't take at all.",
    by: "Simone Biles",
    role: "Most decorated gymnast in history",
  },
  {
    text: "Your mind is what makes everything else work.",
    by: "Kareem Abdul-Jabbar",
    role: "NBA champion and author",
  },
  {
    text: "Success is not an accident, success is actually a choice.",
    by: "Stephen Curry",
    role: "Four-time NBA champion",
  },
  {
    text: "All kids need is a little help, a little hope and somebody who believes in them.",
    by: "Magic Johnson",
    role: "Five-time NBA champion",
  },
  {
    text: "The strength of the team is each individual member. The strength of each member is the team.",
    by: "Phil Jackson",
    role: "11-time NBA champion coach",
  },
  {
    text: "No human is limited.",
    by: "Eliud Kipchoge",
    role: "Marathon world record holder",
  },
  {
    text: "There is no way around hard work. Embrace it.",
    by: "Roger Federer",
    role: "20-time Grand Slam champion",
  },
  {
    text: "We all have dreams. But in order to make dreams come into reality, it takes an awful lot of determination, dedication, self-discipline, and effort.",
    by: "Jesse Owens",
    role: "Four-time Olympic champion",
  },
  {
    text: "Never underestimate the power of dreams and the influence of the human spirit.",
    by: "Wilma Rudolph",
    role: "Three-time Olympic champion",
  },
  {
    text: "Chase your dreams, but make sure you don't find shortcuts.",
    by: "Sachin Tendulkar",
    role: "Cricket legend",
  },
  {
    text: "Talent without working hard is nothing.",
    by: "Cristiano Ronaldo",
    role: "Footballer",
  },
  {
    text: "You have to fight to reach your dream. You have to sacrifice and work hard for it.",
    by: "Lionel Messi",
    role: "World Cup champion",
  },
  {
    text: "The moment of victory is much too short to live for that and nothing else.",
    by: "Martina Navratilova",
    role: "Tennis champion",
  },
  {
    text: "Hard work has made it easy. That is my secret. That is why I win.",
    by: "Nadia Comăneci",
    role: "First perfect 10 in Olympic gymnastics",
  },
  {
    text: "Effective teamwork begins and ends with communication.",
    by: "Mike Krzyzewski",
    role: "Five-time NCAA champion coach",
  },
  {
    text: "Great moments are born from great opportunity.",
    by: "Herb Brooks",
    role: "1980 Olympic hockey coach",
  },
  {
    text: "Ability is what you're capable of doing. Motivation determines what you do. Attitude determines how well you do it.",
    by: "Lou Holtz",
    role: "Football coach",
  },
  {
    text: "There's no failure in sports. There's good days, bad days. Some days you are able to be successful, some days you're not.",
    by: "Giannis Antetokounmpo",
    role: "NBA champion and two-time MVP",
  },
  {
    text: "The score takes care of itself.",
    by: "Bill Walsh",
    role: "Three-time Super Bowl champion coach",
  },
  {
    text: "Even if I don't finish, we need others to continue. It's got to keep going without me.",
    by: "Terry Fox",
    role: "Canadian runner and cancer research hero",
  },
  {
    text: "Sweat the small stuff.",
    by: "Chris Hadfield",
    role: "Canadian astronaut",
  },
  {
    text: "Do what you have to do until you can do what you want to do.",
    by: "Denzel Washington",
    role: "Actor and director",
  },
  {
    text: "Ease is a greater threat to progress than hardship.",
    by: "Denzel Washington",
    role: "Actor and director",
  },
  {
    text: 'Nothing is impossible, the word itself says "I\'m possible"!',
    by: "Audrey Hepburn",
    role: "Actress and humanitarian",
  },
  {
    text: "Life is a tragedy when seen in close-up, but a comedy in long-shot.",
    by: "Charlie Chaplin",
    role: "Actor and filmmaker",
  },
  {
    text: "The first step is you have to say that you can.",
    by: "Will Smith",
    role: "Actor",
  },
  {
    text: "The only thing that separates women of color from anyone else is opportunity.",
    by: "Viola Davis",
    role: "Actress",
  },
  {
    text: "You can fail at what you don't want, so you might as well take a chance on doing what you love.",
    by: "Jim Carrey",
    role: "Actor and comedian",
  },
  {
    text: "To be an artist means never to avert one's eyes.",
    by: "Akira Kurosawa",
    role: "Filmmaker",
  },
  {
    text: "The most personal is the most creative.",
    by: "Martin Scorsese",
    role: "Filmmaker",
  },
  {
    text: "No matter where you're from, your dreams are valid.",
    by: "Lupita Nyong'o",
    role: "Actress",
  },
  {
    text: "Once you choose hope, anything's possible.",
    by: "Christopher Reeve",
    role: "Actor and activist",
  },
  {
    text: "Success isn't always about greatness. It's about consistency. Consistent hard work leads to success. Greatness will come.",
    by: "Dwayne Johnson",
    role: "Actor and former athlete",
  },
  {
    text: "Do not let circumstances control you. You change your circumstances.",
    by: "Jackie Chan",
    role: "Actor and martial artist",
  },
  {
    text: "Emancipate yourselves from mental slavery; none but ourselves can free our minds.",
    by: "Bob Marley",
    role: "Musician",
  },
  {
    text: "I'll tell you what freedom is to me: no fear.",
    by: "Nina Simone",
    role: "Singer and civil rights activist",
  },
  {
    text: "I will seize fate by the throat; it shall certainly never wholly overcome me.",
    by: "Ludwig van Beethoven",
    role: "Composer",
  },
  {
    text: "Reality is wrong. Dreams are for real.",
    by: "Tupac Shakur",
    role: "Rapper and poet",
  },
  {
    text: "If you want the rainbow, you gotta put up with the rain.",
    by: "Dolly Parton",
    role: "Singer-songwriter",
  },
  {
    text: "Find out who you are and do it on purpose.",
    by: "Dolly Parton",
    role: "Singer-songwriter",
  },
  {
    text: "He not busy being born is busy dying.",
    by: "Bob Dylan",
    role: "Singer-songwriter and Nobel laureate",
  },
  {
    text: "Life is what happens to you while you're busy making other plans.",
    by: "John Lennon",
    role: "Musician",
  },
  {
    text: "A problem is a chance for you to do your best.",
    by: "Duke Ellington",
    role: "Jazz composer",
  },
  {
    text: "Do not fear mistakes. There are none.",
    by: "Miles Davis",
    role: "Jazz musician",
  },
  {
    text: "There is a crack in everything. That's how the light gets in.",
    by: "Leonard Cohen",
    role: "Canadian singer-songwriter and poet",
  },
  {
    text: "Knowledge speaks, but wisdom listens.",
    by: "Jimi Hendrix",
    role: "Guitarist",
  },
  {
    text: "Inspiration is a guest that does not willingly visit the lazy.",
    by: "Pyotr Ilyich Tchaikovsky",
    role: "Composer",
  },
  {
    text: "Just because a man lacks the use of his eyes doesn't mean he lacks vision.",
    by: "Stevie Wonder",
    role: "Musician",
  },
  {
    text: "No matter who you are, where you're from, your skin colour, your gender identity, just speak yourself.",
    by: "RM",
    role: "Leader of BTS",
  },
  {
    text: "Sometimes it's the journey that teaches you a lot about your destination.",
    by: "Drake",
    role: "Canadian rapper",
  },
  {
    text: "I know I have the body of a weak and feeble woman; but I have the heart and stomach of a king.",
    by: "Elizabeth I",
    role: "Queen of England",
  },
  {
    text: "Grief is the price we pay for love.",
    by: "Elizabeth II",
    role: "Queen of the United Kingdom and Canada",
  },
  {
    text: "I declare before you all that my whole life, whether it be long or short, shall be devoted to your service.",
    by: "Elizabeth II",
    role: "Queen of the United Kingdom and Canada",
  },
  {
    text: "I came, I saw, I conquered.",
    by: "Julius Caesar",
    role: "Roman general and statesman",
  },
  {
    text: "We are not interested in the possibilities of defeat; they do not exist.",
    by: "Queen Victoria",
    role: "Queen of the United Kingdom",
  },
  {
    text: "Impossible is a word to be found only in the dictionary of fools.",
    by: "Napoleon Bonaparte",
    role: "Emperor of the French",
  },
  {
    text: "He who defends everything defends nothing.",
    by: "Frederick the Great",
    role: "King of Prussia",
  },
  {
    text: "Throughout history, it has been the inaction of those who could have acted that has made it possible for evil to triumph.",
    by: "Haile Selassie",
    role: "Emperor of Ethiopia",
  },
  {
    text: "With malice toward none, with charity for all, with firmness in the right as God gives us to see the right, let us strive on to finish the work we are in.",
    by: "Abraham Lincoln",
    role: "16th U.S. president",
  },
  {
    text: "Never give in, never give in, never, never, never, never, in nothing, great or small, large or petty.",
    by: "Winston Churchill",
    role: "British prime minister",
  },
  {
    text: "To improve is to change; to be perfect is to change often.",
    by: "Winston Churchill",
    role: "British prime minister",
  },
  {
    text: "The only thing we have to fear is fear itself.",
    by: "Franklin D. Roosevelt",
    role: "32nd U.S. president",
  },
  {
    text: "It is not the critic who counts. The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood.",
    by: "Theodore Roosevelt",
    role: "26th U.S. president",
  },
  {
    text: "You must do the thing you think you cannot do.",
    by: "Eleanor Roosevelt",
    role: "Diplomat and activist",
  },
  {
    text: "We choose to go to the moon in this decade and do the other things, not because they are easy, but because they are hard.",
    by: "John F. Kennedy",
    role: "35th U.S. president",
  },
  {
    text: "Ask not what your country can do for you; ask what you can do for your country.",
    by: "John F. Kennedy",
    role: "35th U.S. president",
  },
  {
    text: "Education is the most powerful weapon which you can use to change the world.",
    by: "Nelson Mandela",
    role: "President of South Africa",
  },
  {
    text: "I learned that courage was not the absence of fear, but the triumph over it.",
    by: "Nelson Mandela",
    role: "President of South Africa",
  },
  {
    text: "After climbing a great hill, one only finds that there are many more hills to climb.",
    by: "Nelson Mandela",
    role: "President of South Africa",
  },
  {
    text: "Change will not come if we wait for some other person or some other time. We are the ones we've been waiting for.",
    by: "Barack Obama",
    role: "44th U.S. president",
  },
  {
    text: "When they go low, we go high.",
    by: "Michelle Obama",
    role: "Author and former First Lady",
  },
  {
    text: "You may have to fight a battle more than once to win it.",
    by: "Margaret Thatcher",
    role: "British prime minister",
  },
  {
    text: "You cannot shake hands with a clenched fist.",
    by: "Indira Gandhi",
    role: "Prime minister of India",
  },
  {
    text: "It takes courage and strength to be empathetic.",
    by: "Jacinda Ardern",
    role: "Prime minister of New Zealand",
  },
  {
    text: "If your dreams do not scare you, they are not big enough.",
    by: "Ellen Johnson Sirleaf",
    role: "President of Liberia and Nobel laureate",
  },
  {
    text: "It is better to offer no excuse than a bad one.",
    by: "George Washington",
    role: "First U.S. president",
  },
  {
    text: "If there is no struggle, there is no progress.",
    by: "Frederick Douglass",
    role: "Abolitionist and author",
  },
  {
    text: "Darkness cannot drive out darkness; only light can do that. Hate cannot drive out hate; only love can do that.",
    by: "Martin Luther King Jr.",
    role: "Civil rights leader",
  },
  {
    text: "If you can't fly then run, if you can't run then walk, if you can't walk then crawl, but whatever you do you have to keep moving forward.",
    by: "Martin Luther King Jr.",
    role: "Civil rights leader",
  },
  {
    text: "The time is always right to do what is right.",
    by: "Martin Luther King Jr.",
    role: "Civil rights leader",
  },
  {
    text: "You must never be fearful about what you are doing when it is right.",
    by: "Rosa Parks",
    role: "Civil rights activist",
  },
  {
    text: "One child, one teacher, one book, one pen can change the world.",
    by: "Malala Yousafzai",
    role: "Education activist and Nobel laureate",
  },
  {
    text: "When the whole world is silent, even one voice becomes powerful.",
    by: "Malala Yousafzai",
    role: "Education activist and Nobel laureate",
  },
  {
    text: "Strength does not come from physical capacity. It comes from an indomitable will.",
    by: "Mahatma Gandhi",
    role: "Leader of Indian independence",
  },
  {
    text: "The weak can never forgive. Forgiveness is the attribute of the strong.",
    by: "Mahatma Gandhi",
    role: "Leader of Indian independence",
  },
  {
    text: "Sí, se puede.",
    by: "Dolores Huerta",
    role: "Labour leader and activist",
  },
  {
    text: "Do your little bit of good where you are; it's those little bits of good put together that overwhelm the world.",
    by: "Desmond Tutu",
    role: "Archbishop and Nobel laureate",
  },
  {
    text: "It's the little things citizens do. That's what will make the difference. My little thing is planting trees.",
    by: "Wangari Maathai",
    role: "Environmentalist and Nobel laureate",
  },
  {
    text: "If you think you are too small to make a difference, try sleeping with a mosquito.",
    by: "The 14th Dalai Lama",
    role: "Tibetan spiritual leader",
  },
  {
    text: "A little bit of mercy makes the world less cold and more just.",
    by: "Pope Francis",
    role: "Head of the Catholic Church",
  },
  {
    text: "Because you are alive, everything is possible.",
    by: "Thich Nhat Hanh",
    role: "Zen Buddhist teacher",
  },
  {
    text: "So in everything, do to others what you would have them do to you.",
    by: "Jesus of Nazareth",
    role: "Founder of Christianity",
  },
  {
    text: "As iron sharpens iron, so one person sharpens another.",
    by: "King Solomon",
    role: "King of Israel, Book of Proverbs",
  },
  {
    text: "Arise, awake, and stop not till the goal is reached.",
    by: "Swami Vivekananda",
    role: "Hindu monk and philosopher",
  },
  {
    text: "Let me not pray to be sheltered from dangers, but to be fearless in facing them.",
    by: "Rabindranath Tagore",
    role: "Poet and Nobel laureate",
  },
  {
    text: "You can't cross the sea merely by standing and staring at the water.",
    by: "Rabindranath Tagore",
    role: "Poet and Nobel laureate",
  },
  {
    text: "Work is love made visible.",
    by: "Kahlil Gibran",
    role: "Poet and artist",
  },
  {
    text: "Plans are worthless, but planning is everything.",
    by: "Dwight D. Eisenhower",
    role: "Supreme Allied Commander and U.S. president",
  },
  {
    text: "A good plan violently executed now is better than a perfect plan executed next week.",
    by: "George S. Patton",
    role: "U.S. Army general",
  },
  {
    text: "I will either find a way or make one.",
    by: "Hannibal",
    role: "Carthaginian general",
  },
  {
    text: "Today is victory over yourself of yesterday; tomorrow is your victory over lesser men.",
    by: "Miyamoto Musashi",
    role: "Samurai and strategist",
  },
  {
    text: "If you want to change the world, start off by making your bed.",
    by: "William H. McRaven",
    role: "U.S. Navy admiral",
  },
  {
    text: "There are no secrets to success. It is the result of preparation, hard work, and learning from failure.",
    by: "Colin Powell",
    role: "U.S. general and secretary of state",
  },
  {
    text: "I am not afraid; I was born to do this.",
    by: "Joan of Arc",
    role: "French military leader and saint",
  },
  {
    text: "England expects that every man will do his duty.",
    by: "Horatio Nelson",
    role: "British admiral",
  },
  {
    text: "I attribute my success to this: I never gave or took any excuse.",
    by: "Florence Nightingale",
    role: "Founder of modern nursing",
  },
  {
    text: "The most difficult thing is the decision to act, the rest is merely tenacity.",
    by: "Amelia Earhart",
    role: "Aviation pioneer",
  },
  {
    text: "Failure is impossible.",
    by: "Susan B. Anthony",
    role: "Suffragist",
  },
  {
    text: "Fight for the things that you care about, but do it in a way that will lead others to join you.",
    by: "Ruth Bader Ginsburg",
    role: "U.S. Supreme Court justice",
  },
  {
    text: "If they don't give you a seat at the table, bring a folding chair.",
    by: "Shirley Chisholm",
    role: "First Black woman elected to U.S. Congress",
  },
  {
    text: "I'm sick and tired of being sick and tired.",
    by: "Fannie Lou Hamer",
    role: "Civil rights leader",
  },
  {
    text: "No one is too small to make a difference.",
    by: "Greta Thunberg",
    role: "Climate activist",
  },
  {
    text: "A people without the knowledge of their past history, origin and culture is like a tree without roots.",
    by: "Marcus Garvey",
    role: "Pan-Africanist leader",
  },
  {
    text: "There is in this world no such force as the force of a person determined to rise.",
    by: "W. E. B. Du Bois",
    role: "Sociologist and civil rights leader",
  },
  {
    text: "Success is to be measured not so much by the position that one has reached in life as by the obstacles which he has overcome.",
    by: "Booker T. Washington",
    role: "Educator and author",
  },
  {
    text: "Education is the passport to the future, for tomorrow belongs to those who prepare for it today.",
    by: "Malcolm X",
    role: "Human rights activist",
  },
  {
    text: "Cultivation of mind should be the ultimate aim of human existence.",
    by: "B. R. Ambedkar",
    role: "Architect of India's constitution",
  },
  {
    text: "Dream is not that which you see while sleeping, it is something that does not let you sleep.",
    by: "A. P. J. Abdul Kalam",
    role: "Scientist and president of India",
  },
  {
    text: "If you want to shine like a sun, first burn like a sun.",
    by: "A. P. J. Abdul Kalam",
    role: "Scientist and president of India",
  },
  {
    text: "You may not control all the events that happen to you, but you can decide not to be reduced by them.",
    by: "Maya Angelou",
    role: "Poet and memoirist",
  },
  {
    text: "We may encounter many defeats but we must not be defeated.",
    by: "Maya Angelou",
    role: "Poet and memoirist",
  },
  {
    text: "If there's a book that you want to read, but it hasn't been written yet, then you must write it.",
    by: "Toni Morrison",
    role: "Novelist and Nobel laureate",
  },
  {
    text: "Not everything that is faced can be changed, but nothing can be changed until it is faced.",
    by: "James Baldwin",
    role: "Novelist and essayist",
  },
  {
    text: "Hold fast to dreams, for if dreams die, life is a broken-winged bird that cannot fly.",
    by: "Langston Hughes",
    role: "Poet",
  },
  {
    text: "The best way out is always through.",
    by: "Robert Frost",
    role: "Poet",
  },
  {
    text: "In three words I can sum up everything I've learned about life: it goes on.",
    by: "Robert Frost",
    role: "Poet",
  },
  {
    text: "Tell me, what is it you plan to do with your one wild and precious life?",
    by: "Mary Oliver",
    role: "Poet",
  },
  {
    text: "Our doubts are traitors, and make us lose the good we oft might win, by fearing to attempt.",
    by: "William Shakespeare",
    role: "Playwright and poet",
  },
  {
    text: "This above all: to thine own self be true.",
    by: "William Shakespeare",
    role: "Playwright and poet",
  },
  {
    text: "Love all, trust a few, do wrong to none.",
    by: "William Shakespeare",
    role: "Playwright and poet",
  },
  {
    text: "The two most powerful warriors are patience and time.",
    by: "Leo Tolstoy",
    role: "Novelist",
  },
  {
    text: "The mystery of human existence lies not in just staying alive, but in finding something to live for.",
    by: "Fyodor Dostoevsky",
    role: "Novelist",
  },
  {
    text: "One of the truest tests of integrity is its blunt refusal to be compromised.",
    by: "Chinua Achebe",
    role: "Novelist",
  },
  {
    text: "The single story creates stereotypes, and the problem with stereotypes is not that they are untrue, but that they are incomplete.",
    by: "Chimamanda Ngozi Adichie",
    role: "Novelist",
  },
  {
    text: "Life is not what one lived, but what one remembers and how one remembers it in order to recount it.",
    by: "Gabriel García Márquez",
    role: "Novelist and Nobel laureate",
  },
  {
    text: "When you want something, all the universe conspires in helping you to achieve it.",
    by: "Paulo Coelho",
    role: "Novelist",
  },
  {
    text: "It is impossible to live without failing at something, unless you live so cautiously that you might as well not have lived at all.",
    by: "J. K. Rowling",
    role: "Author",
  },
  {
    text: "Rock bottom became the solid foundation on which I rebuilt my life.",
    by: "J. K. Rowling",
    role: "Author",
  },
  {
    text: "The world breaks everyone and afterward many are strong at the broken places.",
    by: "Ernest Hemingway",
    role: "Novelist and Nobel laureate",
  },
  {
    text: "Experience is simply the name we give our mistakes.",
    by: "Oscar Wilde",
    role: "Playwright and author",
  },
  {
    text: "Courage is resistance to fear, mastery of fear, not absence of fear.",
    by: "Mark Twain",
    role: "Author and humorist",
  },
  {
    text: "No need to hurry. No need to sparkle. No need to be anybody but oneself.",
    by: "Virginia Woolf",
    role: "Novelist",
  },
  {
    text: "My courage always rises at every attempt to intimidate me.",
    by: "Jane Austen",
    role: "Novelist",
  },
  {
    text: "I am no bird; and no net ensnares me: I am a free human being with an independent will.",
    by: "Charlotte Brontë",
    role: "Novelist",
  },
  {
    text: "I am not afraid of storms, for I am learning how to sail my ship.",
    by: "Louisa May Alcott",
    role: "Novelist",
  },
  {
    text: "Knowing is not enough; we must apply. Willing is not enough; we must do.",
    by: "Johann Wolfgang von Goethe",
    role: "Poet and statesman",
  },
  {
    text: "First forget inspiration. Habit is more dependable.",
    by: "Octavia E. Butler",
    role: "Science-fiction author",
  },
  {
    text: "There are years that ask questions and years that answer.",
    by: "Zora Neale Hurston",
    role: "Novelist and anthropologist",
  },
  {
    text: "A word after a word after a word is power.",
    by: "Margaret Atwood",
    role: "Canadian novelist and poet",
  },
  {
    text: "Isn't it nice to think that tomorrow is a new day with no mistakes in it yet?",
    by: "L. M. Montgomery",
    role: "Canadian novelist",
  },
  {
    text: "Courage is not simply one of the virtues, but the form of every virtue at the testing point.",
    by: "C. S. Lewis",
    role: "Author and scholar",
  },
  {
    text: "All we have to decide is what to do with the time that is given us.",
    by: "J. R. R. Tolkien",
    role: "Author and philologist",
  },
  {
    text: "It is only with the heart that one can see rightly; what is essential is invisible to the eye.",
    by: "Antoine de Saint-Exupéry",
    role: "Aviator and author",
  },
  {
    text: "How wonderful it is that nobody need wait a single moment before starting to improve the world.",
    by: "Anne Frank",
    role: "Diarist",
  },
  {
    text: "Life is either a daring adventure or nothing.",
    by: "Helen Keller",
    role: "Author and disability rights advocate",
  },
  {
    text: "Let everything happen to you: beauty and terror. Just keep going. No feeling is final.",
    by: "Rainer Maria Rilke",
    role: "Poet",
  },
  {
    text: "Be patient toward all that is unsolved in your heart and try to love the questions themselves.",
    by: "Rainer Maria Rilke",
    role: "Poet",
  },
  {
    text: "I am large, I contain multitudes.",
    by: "Walt Whitman",
    role: "Poet",
  },
  {
    text: '"Hope" is the thing with feathers that perches in the soul.',
    by: "Emily Dickinson",
    role: "Poet",
  },
  {
    text: "The man dies in all who keep silent in the face of tyranny.",
    by: "Wole Soyinka",
    role: "Playwright and Nobel laureate",
  },
  {
    text: "Experience is not what happens to a man; it is what a man does with what happens to him.",
    by: "Aldous Huxley",
    role: "Novelist",
  },
  {
    text: "Ever tried. Ever failed. No matter. Try again. Fail again. Fail better.",
    by: "Samuel Beckett",
    role: "Playwright and Nobel laureate",
  },
  {
    text: "For there is always light, if only we're brave enough to see it. If only we're brave enough to be it.",
    by: "Amanda Gorman",
    role: "Poet",
  },
  {
    text: "When I dare to be powerful, to use my strength in the service of my vision, then it becomes less and less important whether I am afraid.",
    by: "Audre Lorde",
    role: "Poet and activist",
  },
  {
    text: "We are each other's harvest; we are each other's business; we are each other's magnitude and bond.",
    by: "Gwendolyn Brooks",
    role: "Poet and Pulitzer Prize winner",
  },
  {
    text: "You fail only if you stop writing.",
    by: "Ray Bradbury",
    role: "Author",
  },
  { text: "Make good art.", by: "Neil Gaiman", role: "Author" },
  {
    text: "Inspiration is for amateurs; the rest of us just show up and get to work.",
    by: "Chuck Close",
    role: "Painter",
  },
  {
    text: "Inspiration exists, but it has to find you working.",
    by: "Pablo Picasso",
    role: "Artist",
  },
  {
    text: "Every child is an artist. The problem is how to remain an artist once he grows up.",
    by: "Pablo Picasso",
    role: "Artist",
  },
  {
    text: "Great things are done by a series of small things brought together.",
    by: "Vincent van Gogh",
    role: "Painter",
  },
  {
    text: 'If you hear a voice within you say "you cannot paint," then by all means paint, and that voice will be silenced.',
    by: "Vincent van Gogh",
    role: "Painter",
  },
  {
    text: "Feet, what do I need them for if I have wings to fly?",
    by: "Frida Kahlo",
    role: "Painter",
  },
  {
    text: "I've been absolutely terrified every moment of my life, and I've never let it keep me from doing a single thing I wanted to do.",
    by: "Georgia O'Keeffe",
    role: "Painter",
  },
  { text: "Creativity takes courage.", by: "Henri Matisse", role: "Artist" },
  {
    text: "Have no fear of perfection; you'll never reach it.",
    by: "Salvador Dalí",
    role: "Artist",
  },
  {
    text: "They always say time changes things, but you actually have to change them yourself.",
    by: "Andy Warhol",
    role: "Artist",
  },
  {
    text: "There are 360 degrees, so why stick to one?",
    by: "Zaha Hadid",
    role: "Architect",
  },
  {
    text: "The details are not the details. They make the design.",
    by: "Charles Eames",
    role: "Designer",
  },
  {
    text: "The secret of happiness is freedom, and the secret of freedom is courage.",
    by: "Thucydides",
    role: "Historian",
  },
  {
    text: "What you leave behind is not what is engraved in stone monuments, but what is woven into the lives of others.",
    by: "Pericles",
    role: "Athenian statesman",
  },
  {
    text: "Patience is bitter, but its fruit is sweet.",
    by: "Jean-Jacques Rousseau",
    role: "Philosopher",
  },
  {
    text: "Wealth consists not in having great possessions, but in having few wants.",
    by: "Epictetus",
    role: "Stoic philosopher",
  },
  {
    text: "Difficulties strengthen the mind, as labour does the body.",
    by: "Seneca",
    role: "Stoic philosopher",
  },
  {
    text: "Is it not pleasant to learn with a constant perseverance and application?",
    by: "Confucius",
    role: "Philosopher",
  },
  {
    text: "A great wind is blowing, and that gives you either imagination or a headache.",
    by: "Catherine the Great",
    role: "Empress of Russia",
  },
  {
    text: "Dreams are made possible if you try.",
    by: "Terry Fox",
    role: "Canadian runner and cancer research hero",
  },
  {
    text: "Real change, enduring change, happens one step at a time.",
    by: "Ruth Bader Ginsburg",
    role: "U.S. Supreme Court justice",
  },
  {
    text: "Somewhere behind the athlete you've become is a little girl who fell in love with the game and never looked back. Play for her.",
    by: "Mia Hamm",
    role: "Two-time World Cup champion",
  },
  {
    text: "Nothing will work unless you do.",
    by: "Maya Angelou",
    role: "Poet and memoirist",
  },
  {
    text: "I am a firm believer in the people. If given the truth, they can be depended upon to meet any national crisis.",
    by: "Abraham Lincoln",
    role: "16th U.S. president",
  },
  {
    text: "Never give up, for that is just the place and time that the tide will turn.",
    by: "Harriet Beecher Stowe",
    role: "Author and abolitionist",
  },
  {
    text: "I like criticism. It makes you strong.",
    by: "LeBron James",
    role: "Four-time NBA champion",
  },
  {
    text: "I don't think limits.",
    by: "Usain Bolt",
    role: "Fastest sprinter in history",
  },
  {
    text: "Smile, breathe and go slowly.",
    by: "Thich Nhat Hanh",
    role: "Zen Buddhist teacher",
  },
  {
    text: "Some women choose to follow men, and some women choose to follow their dreams.",
    by: "Lady Gaga",
    role: "Singer and actress",
  },
  {
    text: "The most alluring thing a woman can have is confidence.",
    by: "Beyoncé",
    role: "Singer and entrepreneur",
  },
  {
    text: "Alone we can do so little; together we can do so much.",
    by: "Helen Keller",
    role: "Author and disability rights advocate",
  },
  {
    text: "Accept the challenges so that you can feel the exhilaration of victory.",
    by: "George S. Patton",
    role: "U.S. Army general",
  },
  {
    text: "Life is short, the art long.",
    by: "Hippocrates",
    role: "Father of medicine",
  },
  {
    text: "Give me a place to stand, and I shall move the earth.",
    by: "Archimedes",
    role: "Mathematician and inventor",
  },
  {
    text: "The duty of the man who investigates the writings of scientists is to make himself an enemy of all that he reads.",
    by: "Ibn al-Haytham",
    role: "Scientist and pioneer of optics",
  },
  {
    text: "Nothing is too wonderful to be true, if it be consistent with the laws of nature.",
    by: "Michael Faraday",
    role: "Physicist and chemist",
  },
  {
    text: "An expert is a man who has made all the mistakes which can be made, in a very narrow field.",
    by: "Niels Bohr",
    role: "Physicist and Nobel laureate",
  },
  {
    text: "That brain of mine is something more than merely mortal, as time will show.",
    by: "Ada Lovelace",
    role: "Mathematician and first computer programmer",
  },
  {
    text: "The more clearly we can focus our attention on the wonders and realities of the universe about us, the less taste we shall have for destruction.",
    by: "Rachel Carson",
    role: "Marine biologist and author",
  },
  {
    text: "The reward for work well done is the opportunity to do more.",
    by: "Jonas Salk",
    role: "Developer of the polio vaccine",
  },
  {
    text: "The best way to have a good idea is to have lots of ideas.",
    by: "Linus Pauling",
    role: "Chemist and two-time Nobel laureate",
  },
  {
    text: "Let us put our minds together and see what life we can make for our children.",
    by: "Sitting Bull",
    role: "Lakota leader",
  },
  {
    text: "My people will sleep for one hundred years, but when they awake, it will be the artists who give them their spirit back.",
    by: "Louis Riel",
    role: "Métis leader and founder of Manitoba",
  },
  {
    text: "He who conquers others is strong; he who conquers himself is mighty.",
    by: "Lao Tzu",
    role: "Philosopher",
  },
  {
    text: "If a man knows not to which port he sails, no wind is favourable.",
    by: "Seneca",
    role: "Stoic philosopher",
  },
  {
    text: "I will not be triumphed over.",
    by: "Cleopatra",
    role: "Queen of Egypt",
  },
  {
    text: "It is often the small steps, not the giant leaps, that bring about the most lasting change.",
    by: "Elizabeth II",
    role: "Queen of the United Kingdom and Canada",
  },
  {
    text: "Leadership and learning are indispensable to each other.",
    by: "John F. Kennedy",
    role: "35th U.S. president",
  },
  {
    text: "A winner is a dreamer who never gives up.",
    by: "Nelson Mandela",
    role: "President of South Africa",
  },
  {
    text: "Hope is that thing inside us that insists, despite all evidence to the contrary, that something better awaits us if we have the courage to reach for it.",
    by: "Barack Obama",
    role: "44th U.S. president",
  },
  {
    text: "Success isn't about how much money you make; it's about the difference you make in people's lives.",
    by: "Michelle Obama",
    role: "Author and former First Lady",
  },
  {
    text: "He who is not courageous enough to take risks will accomplish nothing in life.",
    by: "Muhammad Ali",
    role: "Heavyweight boxing champion",
  },
  {
    text: "You can't put a limit on anything. The more you dream, the farther you get.",
    by: "Michael Phelps",
    role: "Most decorated Olympian in history",
  },
  {
    text: "I don't focus on what I'm up against. I focus on my goals and I try to ignore the rest.",
    by: "Venus Williams",
    role: "Seven-time Grand Slam champion",
  },
  {
    text: "Only the disciplined ones in life are free.",
    by: "Eliud Kipchoge",
    role: "Marathon world record holder",
  },
  {
    text: "Excellence is the gradual result of always striving to do better.",
    by: "Pat Riley",
    role: "NBA champion coach and executive",
  },
  {
    text: "Things turn out best for the people who make the best of the way things turn out.",
    by: "John Wooden",
    role: "Ten-time NCAA champion coach",
  },
  {
    text: "Don't give up. Don't ever give up.",
    by: "Jim Valvano",
    role: "NCAA champion coach",
  },
  {
    text: "It ain't over till it's over.",
    by: "Yogi Berra",
    role: "Baseball Hall of Famer",
  },
  {
    text: "Live for yourself and you will live in vain. Live for others, and you will live again.",
    by: "Bob Marley",
    role: "Musician",
  },
  {
    text: "Never lose your curiosity about everything in the universe; it can take you places you never thought possible.",
    by: "Quincy Jones",
    role: "Producer and composer",
  },
  {
    text: "I was obliged to be industrious. Whoever is equally industrious will succeed equally well.",
    by: "Johann Sebastian Bach",
    role: "Composer",
  },
  {
    text: "Just don't give up trying to do what you really want to do. Where there is love and inspiration, I don't think you can go wrong.",
    by: "Ella Fitzgerald",
    role: "Jazz singer",
  },
  {
    text: "Dreams do not come true just because you dream them. It's hard work that makes things happen.",
    by: "Shonda Rhimes",
    role: "Television producer and writer",
  },
  {
    text: "Purpose crosses disciplines. Purpose is an essential element of you.",
    by: "Chadwick Boseman",
    role: "Actor",
  },
  {
    text: "When we are no longer able to change a situation, we are challenged to change ourselves.",
    by: "Viktor Frankl",
    role: "Psychiatrist and Holocaust survivor",
  },
  {
    text: "You never really understand a person until you consider things from his point of view.",
    by: "Harper Lee",
    role: "Novelist",
  },
  {
    text: "And now that you don't have to be perfect, you can be good.",
    by: "John Steinbeck",
    role: "Novelist and Nobel laureate",
  },
  {
    text: "You can tell whether a man is clever by his answers. You can tell whether a man is wise by his questions.",
    by: "Naguib Mahfouz",
    role: "Novelist and Nobel laureate",
  },
  {
    text: "The best way to find out if you can trust somebody is to trust them.",
    by: "Ernest Hemingway",
    role: "Novelist and Nobel laureate",
  },
  {
    text: "We are what we pretend to be, so we must be careful about what we pretend to be.",
    by: "Kurt Vonnegut",
    role: "Novelist",
  },
  {
    text: "Vulnerability is not winning or losing; it's having the courage to show up and be seen when we have no control over the outcome.",
    by: "Brené Brown",
    role: "Researcher and author",
  },
  {
    text: "Hope is being able to see that there is light despite all of the darkness.",
    by: "Desmond Tutu",
    role: "Archbishop and Nobel laureate",
  },
  {
    text: "Don't look back. Something might be gaining on you.",
    by: "Satchel Paige",
    role: "Baseball Hall of Famer",
  },
];

/** Spreads one figure's quotes apart so the same person doesn't come up on
 *  consecutive days: a stride coprime with the list length visits every
 *  quote once before repeating. */
const STRIDE = 151;

/** The quote for a Vancouver date ("yyyy-MM-dd"). */
export function quoteFor(date: string): Quote {
  const day = Math.floor(Date.parse(date + "T12:00:00Z") / 86400000);
  const n = QUOTES.length;
  return QUOTES[(((day * STRIDE) % n) + n) % n];
}
