/* Glimmer Trail: The Inner Garden (ages 9 and up). A path of fifteen thoughtful lessons with two guides.
   - Lumen is the calm, curious voice that asks questions. Querel is the quick, clever, tricky voice that whispers "what if" and "I bet". Querel is never a villain. Querel is a part of everyone, and the lessons teach how to listen, check and choose.
   - The big idea: feelings are energy in motion (the word emotion comes from a Latin word meaning "to move out"). They are the weather and the soil. Ideas, goals and values are seeds. What we do with the energy helps decide what grows.
   - Fifteen lessons feed eleven "nutrients" (clear thinking, curiosity, wonder, gratitude, love, respect, acceptance, ownership, family, creativity, courage): meeting the two voices, naming and riding feelings, spotting thinking tricks, fact versus story,
     better questions, wonder, gratitude, love in action, respect and acceptance, ownership and repair, family and roots, creative seeds, courage and "not yet", big questions with no single answer, and a seed-planting capstone.
   - Each lesson is a short set of cards: a conversation between the guides, pick-the-best-answer, sort, put-in-order, "explore" cards that have no wrong answer, and a reflection card. Each ends with a seed the child plants in their garden. No timers, no lives, no scores that go down.
   - Reflections are private: they are saved only on this device in the explorer's own journal, and a grown-up can only see a note the child chooses to share. Grown-ups, Progress shows each explorer's garden, any shared notes, and a conversation starter for every lesson.
   - Lessons plug into Lessons with GTLessons.addStep and addPath (tiers: Explorers), count in the path, and give +1 star the first time each is finished. Saved in d.garden (lesson counts, planted seeds, journal notes). Not therapy or medical advice. Loaded after minipaths2.js. */
(function(){
"use strict";

const S=(...l)=>({t:"story",l});
const P=(q,o,why,b)=>({t:"pick",q,o,why,b});
const E=(q,o,why)=>({t:"explore",q,o,why});
const So=(q,bins,items,why)=>({t:"sort",q,bins,items,why});
const O=(q,steps,why)=>({t:"order",q,steps,why});
const T=(q,hint)=>({t:"think",q,hint});
const L=(id,e,title,why,n,seed,talk,cards)=>({id:"ig_"+id,e,title,why,n,seed,talk,cards});
const LESSONS=[
L("meet","🕯️","Meet Lumen and Querel","Two voices, one garden: how thoughts, feelings and seeds fit together.",["thinking","curiosity"],
 "Every thought is a visitor. I can ask it a question before I believe it.",
 "Which voice do you hear more, the quick worried one or the calm curious one? When did a calm question last help you?",[
 S(["l","Hello, trail-walker. I am Lumen. I carry a small light, and I ask calm questions."],["q","And I am Querel. I whisper “what if?” and “I bet…”. I am clever, quick, and sometimes completely wrong."],["l","Everyone has both voices. Querel is not bad. Querel is just loud, and in a hurry."],["q","Hey! … Fair."],["l","On this trail we do not silence anyone. We listen, we ask questions, and we grow something good."]),
 P("Querel says: “Everyone will laugh at my idea.” What does Lumen do first?",["Ask: how do I know that?","Tell Querel to be quiet","Believe it and say nothing"],"A thought is not a fact. A calm question lets us check it. Pushing a thought away usually just makes it louder."),
 E("Where in your body do you first notice a big feeling?",[["In my head","Some people feel pressure or buzzing in the head when they are worried or excited."],["In my tummy","Butterflies and knots are very common. The tummy and the brain talk to each other all day."],["In my chest","A tight or racing chest often comes with fear, sadness or excitement."],["In my hands, face or legs","Hot cheeks, shaky hands and restless legs are all signals too."]],"Your body sends messages before your mind finds the words. Noticing where you feel something is the first step to understanding it."),
 S(["l","Picture your mind as a garden. Ideas, goals and values are seeds."],["q","And feelings?"],["l","Feelings are the weather and the soil. The word emotion comes from a Latin word that means “to move out”. A feeling is energy in motion."],["q","So a feeling is energy that wants to go somewhere?"],["l","Yes. What we do with that energy helps decide what grows."]),
 P("In the garden idea, what are feelings like?",["Energy in motion: the weather and soil that help seeds grow","Mistakes that should be pulled up","Weeds that have no use"],"Every feeling carries energy and information. Some are comfortable and some are not, and all of them are allowed. What we do next is the choice."),
 T("Which seed would you like to grow this year? It could be a skill, a goal, or a way of being.","It can be anything: kindness, drawing, being brave, learning to cook…")]),
L("energy","🌊","Energy in motion","Feelings are messages. Learn to name them, ride them and choose what to do.",["acceptance","courage"],
 "Every feeling is a message. I can listen without letting it drive.",
 "Think of a big feeling someone in the family had this week. What do you think it was asking for?",[
 S(["l","A feeling is like a wave. It rises, it peaks, and it passes. It usually passes sooner when we stop fighting it."],["q","But the big ones feel like they last forever!"],["l","They do feel that way. That is part of how waves work. Name it, breathe, and watch it move."]),
 So("Is this the feeling, or what I do with it?",[["🌊","The feeling"],["🏃","What I do"]],[["😠","Anger rising",0],["🚪","Slamming a door",1],["😟","Feeling nervous",0],["🌬️","Taking three slow breaths",1],["😒","Feeling jealous",0],["🗣️","Saying “I am upset and I need a minute”",1],["😞","Feeling disappointed",0],["📢","Shouting at my sister",1]],"Feelings arrive on their own. Actions are choices. We can have any feeling and still choose a kind action."),
 E("Anger often wears a mask. What might be underneath it?",[["Hurt","“You did not include me” can turn into anger because it hurts."],["Fear","When we feel unsafe or worried, anger can show up to protect us."],["Feeling unfair or unheard","Not being listened to is a very common spark for anger."],["Being tired or hungry","A tired or hungry body has much less patience. Sometimes the best fix is a snack or a rest."]],"Asking “what is under this?” helps us solve the real problem, not just the loud part of it."),
 P("Your heart pounds before a performance. A helpful way to see it:",["My body is getting energy ready to help me, so I can use it","Something is wrong with me","I should cancel"],"Nerves and excitement feel very alike in the body. Many researchers suggest that telling yourself “I am getting ready” can work better than “calm down”."),
 O("A path for a big feeling. Put it in order.",[["⏸️","Pause and notice: “I am having a big feeling”"],["🏷️","Name it: “This is anger”"],["🌬️","Breathe slowly while the wave eases"],["❓","Ask: what do I need?"],["🌱","Choose a kind action"]],"Naming a feeling and pausing gives your thinking brain time to catch up."),
 T("Think of a recent big feeling. What do you think it was asking for?","For example: rest, a hug, space, to be heard, to fix something…")]),
L("traps","🕵️","The tricky-thought detective","Spot the thinking tricks Querel loves, and answer them with better questions.",["thinking","acceptance"],
 "A thought is a guess until I check it.",
 "Ask your child for a tricky thought they caught this week. What question did they ask it? Share one of your own.",[
 S(["q","I ALWAYS mess up. Everything goes wrong."],["l","Always? Everything? Let us investigate. That is a trick with a name: Always and Never."],["l","Querel has a few favorite tricks: Always/Never, Mind-reading, the Disaster movie, Labels, the Should-storm, and the Only-the-bad filter. Once you can name a trick, it loses a lot of its power."]),
 P("“I failed one quiz, so I am bad at maths forever.” Which trick is this?",["Always/Never: one time becomes forever","Mind-reading","Labels only"],"One quiz is one quiz. Forever is a guess about the future that nobody can check."),
 P("“Everyone saw me trip and now they think I am silly.” Which trick is this?",["Mind-reading: guessing what others think","Disaster movie","Should-storm"],"We cannot see inside other people’s heads. Most people are busy thinking about themselves."),
 P("“If I forget one line, the whole play will be ruined and I will never act again.” Which trick is this?",["Disaster movie: jumping to the worst ending","Mind-reading","Only-the-bad filter"],"The worst case is possible but not likely. Ask: what is most likely, and what would I do if it happened?"),
 P("“I am just stupid.” Which trick is this, and what helps?",["A Label. Describe what happened instead: “I got that one wrong”","Mind-reading. Ask everyone","It is true, so accept it"],"A label turns one moment into who you are. A description keeps it small and fixable."),
 So("Querel’s trick, or Lumen’s question?",[["🦊","Querel’s trick"],["🕯️","Lumen’s question"]],[["🦊","“I never get picked”",0],["🕯️","“When did I get picked?”",1],["🦊","“They must hate me”",0],["🕯️","“What else could explain why she did not wave?”",1],["🦊","“This will be a total disaster”",0],["🕯️","“What is most likely to happen?”",1],["🦊","“I should be perfect by now”",0],["🕯️","“I am learning. Mistakes show me what to practice”",1]],"A question opens the door. A trick slams it shut. You can turn most tricks into questions."),
 P("Querel says: “Nobody likes my drawing.” Which question helps most?",["What did my friend actually say or do?","Why am I so bad at everything?","Should I never draw again?"],"Start with facts you can check. Then you can decide what the facts mean."),
 T("Write one tricky thought you have had. Then write a Lumen question for it.","Example: “I always get left out.” → “When was a time I was included?”")]),
L("fact","🔭","Fact or story?","Separate what you can see from what you add, and check claims before you believe them.",["thinking","curiosity"],
 "Facts are what I can see or measure. Stories are what I add. Both matter, but I should know which is which.",
 "Pick a headline or claim you saw this week. Who said it? What evidence did they give? Do other sources agree?",[
 S(["q","She ignored me!"],["l","What did you see?"],["q","She walked past with headphones on."],["l","That is the fact. “She ignored me” is the story you added. The story might be true, but it is a guess until you check."]),
 So("Fact I can check, or story I add?",[["📏","Fact I can check"],["💭","Story I add"]],[["🚌","The bus was ten minutes late",0],["😒","The driver does not care",1],["📱","Mia did not answer my message",0],["😡","Mia is mad at me",1],["🌧️","It rained all afternoon",0],["😩","Rainy days are the worst",1]],"Facts can be measured, seen or recorded. Stories are our explanations and opinions. We need both, but we should not mix them up."),
 P("Which question helps turn a story back into facts?",["What would a camera have recorded?","Who is to blame?","What is the worst that could happen?"],"A camera records only what happened, with no opinions added."),
 P("A video says “Scientists prove chocolate cures everything!” What does a good thinker do?",["Ask who made the claim, what evidence there is, and whether other sources agree","Share it right away","Believe it because it has lots of likes"],"Likes measure popularity, not truth. Check the source, the evidence, and whether other reliable sources say the same."),
 E("Two people see the same event and tell it differently. Why might that happen?",[["They noticed different parts","Our attention is like a flashlight. It lights up some things and leaves others dark."],["They felt different that day","A tired or worried mind notices different things than a happy one."],["They knew different things beforehand","What we already know shapes what we see."],["They stood in different places","Position changes the view, in a very real way."]],"Both people can be honest and still see different parts of the same thing. Curious questions bring the pieces together."),
 T("Think of a time a story you told yourself was different from the facts. What happened?","What did you check, and what did you find out?")]),
L("questions","❓","Better questions","Questions are doors. Learn to ask the kind that open things up.",["curiosity","thinking"],
 "A good question is a door.",
 "Over dinner, try a “wonder question” that has no quick answer. Let everyone guess before anyone looks it up.",[
 S(["l","Some questions close a door: Is it big? Yes or no. Some open one: How does it work?"],["q","Open questions are harder to answer."],["l","That is why they teach us more. Scientists, inventors and detectives all live in open questions."]),
 So("Closed question, or open question?",[["🚪","Closed (yes or no)"],["🌅","Open (many answers)"]],[["❔","Did you like it?",0],["💬","What did you like most about it?",1],["❔","Is it big?",0],["🔧","How does it work?",1],["❔","Are you sad?",0],["💭","What was that like for you?",1]],"Closed questions check a detail. Open questions invite someone to teach you something."),
 P("You see a leaf floating upstream in a river. Which question could lead to a discovery?",["What could be pushing it, and how could I test that?","Is it a leaf?","Why is everything so weird?"],"A good question points toward something you can look at or test."),
 O("How to investigate a question. Put it in order.",[["❓","Wonder about something"],["💡","Make a guess"],["🧪","Test it carefully and safely"],["👀","Look at what really happened"],["🔄","Ask a new question"]],"Real investigations loop. Every answer makes a better question."),
 E("Which big question makes you curious?",[["Why do we dream?","Scientists are still working on it. Ideas include sorting memories and working through feelings."],["How do birds know where to migrate?","Many birds use the Earth’s magnetic field, the stars, the sun, landmarks and even smell."],["What is the biggest number?","There is no biggest number. You can always add one more."],["Why do people speak different languages?","As groups of people spread over the world, their languages slowly changed over thousands of years, like branches of a tree."]],"Nobody knows everything about any of these. Curiosity means being comfortable with “I do not know yet”."),
 T("Write a question you cannot stop wondering about. What is one way you could look for clues?","Who could you ask, what could you read or test?")]),
L("wonder","🌌","Wonder and the bigger picture","Awe makes the world bigger and our worries smaller. Practice noticing it.",["wonder","gratitude"],
 "Wonder makes my world bigger and my worries smaller.",
 "Go outside together at dusk or night and look up for three minutes without phones. What did each person notice?",[
 S(["l","Awe is the feeling you get when something is vast or amazing: a huge tree, the stars, a piece of music that gives you chills."],["q","Does it do anything useful?"],["l","Researchers who study awe often find it makes people feel more connected, more humble and kinder. It is a gift that costs nothing."]),
 P("Sunlight takes about how long to travel from the Sun to the Earth?",["About 8 minutes","About 8 seconds","About 8 hours"],"When you see the Sun, you are seeing it as it was about 8 minutes ago. Light is fast, but space is huge."),
 P("About how many tiny living things can live in a teaspoon of healthy soil?",["Billions","Hundreds","None"],"Soil is alive. Bacteria, fungi and tiny animals work together to feed plants. Our garden metaphor is real!"),
 P("Where were many of the atoms in your body made?",["Inside stars, long ago","In a factory","Only in the ocean"],"Elements like carbon and oxygen were forged inside stars that lived and ended before our Sun was born. You are made of old starlight and stardust."),
 E("What makes you feel wonder?",[["The night sky","Looking at stars means looking back in time. Some of that light left its star thousands of years ago."],["A tiny creature up close","Slow down and look closely at an ant or a leaf. There is a whole world there."],["Music","Sound waves turn into feelings. Nobody fully understands why music can give us chills, and that is wonderful."],["A big idea","Ideas like infinity, time or how life began can feel like standing at the edge of the ocean."]],"Wonder is like a muscle. Look slowly and ask: how is this even possible?"),
 T("Describe a moment you felt wonder. What were you noticing?","What did you see, hear or think?")]),
L("thanks","💛","Gratitude","Noticing what is already good, who helped, and how to say thank you so it lands.",["gratitude","love"],
 "Gratitude is noticing what is already growing.",
 "Each person shares one specific thing they are grateful for today and the person or thing behind it.",[
 S(["l","Gratitude is not pretending everything is perfect. It is noticing the good that is real."],["q","What if my life is not perfect?"],["l","Then you can hold both. Hard things and good things can be true on the same day."]),
 P("Which thank-you is strongest?",["“Thank you for staying after practice to show me that move. It finally clicked.”","“Thanks.”","“Thanks for stuff.”"],"A strong thank-you says what the person did and what it meant to you. It helps them feel seen."),
 E("A slice of toast reaches your plate. Who helped it get there?",[["Farmers","They grew and harvested the wheat, often in all kinds of weather."],["Truck drivers and shop workers","Someone moved the bread and stocked the shelves before you woke up."],["Bakers","Baking is early work. Many bakers start while it is still dark."],["The person who made it for me","Someone chose, bought and cooked it. That is care, even when it is routine."]],"Almost everything we use comes from a long chain of people. Following the chain is a gratitude superpower."),
 E("Gratitude can feel…",[["Warm","A glow in the chest is common."],["Awkward","Saying thank you can feel exposed. That is okay."],["Like I owe something","Gratitude is not a debt. It is noticing a gift."],["Peaceful","Noticing what is good can slow the mind down."]],"All of these are normal. There is no right way to feel thankful."),
 P("Querel says: “I only feel thankful when things go my way.” Lumen could say:",["That is normal. Practice noticing small good things, even on hard days","Then you are a bad person","Gratitude is only for people who have a lot"],"Gratitude is a practice, not a personality. Noticing one small good thing a day, like warm water or a kind word, builds the habit."),
 T("Write a specific thank-you to someone. You do not have to send it.","Who, what did they do, and what did it mean to you?")]),
L("love","💗","Love in action","Love is a feeling and also something we do: attention, kindness and showing up.",["love","respect"],
 "Love is attention plus action.",
 "Ask each other: how do you like to be shown you are loved? Try one new way this week.",[
 S(["l","Love is a feeling, and it is also what we do. The first gift of love is attention: really listening."],["q","Even when I am annoyed with them?"],["l","Yes. Love and annoyed can live in the same room. Love decides how we act while we feel annoyed."]),
 So("Does this show care, or hurt the connection?",[["💗","Shows care"],["💔","Hurts connection"]],[["📵","Putting my phone away to listen",0],["😆","Laughing at someone’s mistake",1],["🤝","Helping without being asked",0],["🙊","Giving the silent treatment to punish",1],["🫂","Saying “I am here” when someone is sad",0],["🙄","Rolling my eyes while someone talks",1]],"Small actions add up. Care is built and hurt is built from the little things we do every day."),
 P("A sibling is upset. What is the most loving first move?",["Sit near them and ask if they want company or space","Tell them it is not a big deal","Tell them to stop crying"],"Asking respects what they need. Many people just want someone to be there and to listen."),
 E("People feel cared for in different ways. Which fits you?",[["Kind words","Hearing “I am proud of you” can mean everything to some people."],["Time together","Undivided attention, even for ten minutes, is a big gift."],["Help","Someone doing a task for you or with you says “I am on your team”."],["Hugs or closeness","Touch can be very comforting, and only when it is welcome."],["Gifts or surprises","A small thoughtful thing can say “I thought of you”."]],"These are not a test. Most of us like several. The best way to know is to ask: how can I support you?"),
 P("Does loving someone mean always agreeing with them?",["No. We can disagree and still care, kindly","Yes, always","Only with friends"],"Real love can handle honest disagreement when it is said with respect."),
 T("What is one small act of love you could do for someone today?","Think of someone: what would they notice and enjoy?")]),
L("respect","🤝","Respect and acceptance","Accept what is without approving of everything, and respect people even when you disagree.",["respect","acceptance"],
 "I can accept without approving, and respect without agreeing.",
 "Talk about a time you changed your mind after really listening to someone with a different view.",[
 S(["l","Acceptance means seeing what is, without fighting it. It is not the same as approval."],["q","So I can accept that I am nervous without liking it?"],["l","Exactly. Acceptance clears the ground. From there, you can choose what to do next."]),
 P("Respect means…",["Treating others as important, even when we disagree","Always agreeing","Being afraid of them"],"Respect says: you matter, and your view is worth hearing."),
 So("Respectful, or not?",[["🤝","Respectful"],["🚫","Not respectful"]],[["🙋","Asking before borrowing",0],["😏","Making fun of someone’s accent",1],["👂","Listening until someone finishes",0],["🗯️","Calling people names when I disagree",1],["💬","Saying “I see it differently”",0],["🚷","Leaving someone out because they are different",1]],"Respect shows in small habits: asking, listening, and disagreeing without putting people down."),
 P("A classmate’s family celebrates differently from yours. A respectful, curious response:",["Ask what it means to them and listen","Tell them it is strange","Pretend not to notice"],"Different is not wrong. Curiosity builds friendship."),
 P("Accepting yourself means…",["Treating yourself kindly while still growing","Never trying to change","Thinking you are perfect"],"Acceptance and growth work together. We grow best in kind soil."),
 T("What is something about yourself that is hard to accept? What would you say to a friend who felt the same?","Often we are kinder to friends than to ourselves.")]),
L("own","🧭","Ownership and repair","Own your part, repair what you can, and learn. Power comes from owning what is yours.",["ownership","courage"],
 "I can own my part, repair what I can, and learn.",
 "Share a mistake you made and how you repaired it. Show that grown-ups have their own part to own too.",[
 S(["q","It was not my fault!"],["l","Maybe part of it was not. Ownership asks: what is my part? It is not about blame. It is about power. If it is mine, I can change it."]),
 So("My part, or not mine to control?",[["🧭","My part"],["🌦️","Not mine to control"]],[["⚽","Choosing to play ball indoors",0],["🏺","The vase being fragile",1],["🗣️","How I speak up afterwards",0],["😮","How my parent feels at first",1],["🤥","Whether I tell the truth",0],["🌧️","The rain that kept us inside",1]],"We cannot control other people’s feelings or the weather. We can control our choices and our response."),
 O("Repair after a mistake. Put it in order.",[["🧭","Own it: say what I did"],["💬","Name the impact: how it affected them"],["🙏","Say sorry, without “but”"],["🛠️","Make it right, or ask how"],["🌱","Learn: what will I do differently?"]],"Owning, caring about the impact, repairing and learning turn a mistake into growth."),
 P("Which is a real apology?",["“I am sorry I took your pencil without asking. That was not fair. Can I replace it?”","“I am sorry you are upset.”","“Sorry, but you were too slow.”"],"A real apology names what we did and offers to make it right. “If” and “but” take the apology back."),
 P("“I was tired” can be…",["An explanation, and I still make it right","A reason I do not need to apologize","A lie"],"Reasons help us understand. They do not erase the effect. We can be kind to ourselves and still repair."),
 T("Think of a time you owned a mistake, or wish you had. What did it take, or what would it take?","What helped you do it, or what got in the way?")]),
L("family","🌳","Family and roots","Families come in many shapes. Their stories, care and teamwork are roots.",["family","gratitude"],
 "My roots are stories. I can ask for them and keep them.",
 "This week, each person answers one question from the list in the lesson. Write down one story you want to keep.",[
 S(["l","Families come in many shapes: parents, grandparents, step-families, foster and adoptive families, single parents, aunts, uncles and chosen family. What makes a family is care and commitment."],["q","What if my family is far away, or things are hard at home?"],["l","Then other trusted grown-ups can be home base too. If something feels hard or unsafe, telling a trusted adult is always the right thing to do."]),
 E("Which question would you like to ask someone in your family?",[["What was your favorite game as a kid?","You may learn something funny, and that they were once your age."],["What is the bravest thing you have done?","Brave stories help us feel braver."],["What do you hope for me?","Hopes are a way of saying I believe in you."],["What do you know about where our name or our family came from?","Names and places hold stories. Some are joyful and some are hard."]],"Ask, then listen. Stories are how families pass on love and wisdom."),
 P("Why do family stories matter?",["They show where we come from and what people cared about, and they help us feel connected","They are only for old people","They are always exactly accurate"],"Memories change a little as they are told. Their meaning is what matters most."),
 So("Does this help the family feel like a team?",[["🏡","Team move"],["⚠️","Pulls us apart"]],[["🧹","Doing a chore without being asked",0],["📊","Keeping score of who did more",1],["🙏","Saying thank you for dinner",0],["🚪","Slamming doors",1],["👂","Listening to a sibling’s idea",0],["📱","Ignoring everyone for a screen at dinner",1]],"Teamwork at home is built from small things done with care."),
 P("A grown-up at home seems stressed. A kind move:",["Ask “Would you like a hug or some help?”","Tell them to calm down","Stay out of sight and say nothing"],"Offering choices respects what they need. Care often starts with a question."),
 T("Write three things you appreciate about home or someone in it, or a question you will ask them this week.","Big or small: a smell, a habit, a joke, a person.")]),
L("create","🎨","Creative seeds","Creativity grows from play, mess and rough drafts. Learn to keep going.",["creativity","courage"],
 "Creating starts messy. Keep going.",
 "Choose a family creative challenge for the weekend: a story in 20 words, a toy from recycling, a song with three notes.",[
 S(["q","What if we try something nobody has tried?"],["l","That is the beginning of every invention. Creativity is mixing old ideas in a new way, and the middle always looks messy."],["q","Mine always looks wrong at first."],["l","First drafts are supposed to be rough. That is how they get better."]),
 O("A creative process. Put it in order.",[["🎲","Play with ideas and do not judge yet"],["👆","Pick one to try"],["✏️","Make a rough first version"],["🔍","Look kindly: what works, and what could improve?"],["📣","Share it"]],"Playing, trying, improving and sharing is how most makers work."),
 P("Your drawing does not look like you imagined. A good next step:",["Notice what works, then try a small change or a new draft","Throw it away","Decide you are not creative"],"Creativity is mostly practice and revision, not instant magic."),
 P("In a brainstorm, the best rule is…",["Make lots of ideas first and judge them later","Pick the first idea","Only share perfect ideas"],"Quantity first, quality later. Judging too early closes the door."),
 E("Limits can spark creativity. Which challenge would you try?",[["A story in exactly 20 words","Short limits make you choose each word carefully."],["A toy made from things in a recycling bin","Using what you have forces new ideas."],["A drawing using only circles","A rule can free the imagination."],["A song with only three notes","Tiny limits can lead to surprisingly big ideas."]],"A limit gives your brain something to push against, and often the best idea shows up."),
 T("Invent something: a creature, a game, a tool. What does it do, and what problem does it solve or what joy does it bring?","There is no wrong idea here.")]),
L("courage","🦁","Courage and “not yet”","Fear is energy. Courage is a small next step. Mistakes are information.",["courage","ownership"],
 "Courage is not the lack of fear. It is the next small brave step.",
 "Share a time you did something scary. What was your smallest first step?",[
 S(["q","I am scared."],["l","Fear is energy that says be careful. Courage is carefully taking one small step anyway."]),
 P("What is courage?",["Taking a step toward something that matters while feeling afraid","Never feeling afraid","Showing off"],"Brave people feel fear too. They just take a step."),
 P("Add one small word to “I cannot do it.”",["“I cannot do it yet.”","“I cannot do it ever.”","“I will not try.”"],"“Yet” says skills can grow with practice. Believing you can improve helps people keep practicing."),
 O("Break a scary goal into steps: “speak up in class”. Order from smallest to biggest.",[["👋","Say hello to the teacher"],["💬","Answer a question quietly to a friend"],["🙋","Share one idea in a small group"],["🎤","Raise my hand in front of the class"]],"Small steps make a big goal reachable, and each one builds confidence."),
 E("When we make a mistake, what can it tell us?",[["What to practice","Mistakes point at the exact skill to work on."],["Which strategy to change","Different tries show what works."],["That I am attempting something hard","If it were easy, you would not make mistakes."],["That I might need help","Asking for help is a strong move."]],"A mistake is information. We do not have to like it to learn from it."),
 T("What is one brave thing you want to try? What is the tiniest first step?","Make the first step so small it feels easy.")]),
L("big","⚖️","Big questions","Some questions do not have one right answer. Practice giving reasons and listening.",["thinking","respect","wonder"],
 "I can think about big questions and respect other answers.",
 "Choose one big question from the lesson and ask it at dinner. Give a reason for your view and listen to someone else’s.",[
 S(["l","Some questions have no single right answer. They are for thinking. A good thinker gives reasons and listens to reasons."],["q","What if people disagree?"],["l","Then you may learn something. The goal is not to win. It is to understand more than before."]),
 E("Is it ever okay to tell a lie?",[["Never, honesty builds trust","Trust is hard to build and easy to break. Some people think honesty always matters most."],["Sometimes, to protect someone from harm","Many people agree that hiding a friend from real danger can be right."],["A kind white lie, like “I love your drawing”","Others say we can be kind and honest at once: “I love the colors you chose.”"],["It depends on why, and who it affects","Careful thinkers weigh reasons and effects, not just rules."]],"There is no single answer. Thinking about reasons and effects is the skill."),
 E("Three kids and one pizza. One has not eaten all day. What is fair?",[["Equal slices","Equal feels simple and fair, but it ignores different needs."],["The hungriest gets more","This is fairness based on need. It can feel fair if everyone understands why."],["Ask everyone and decide together","Fair choices are often made by listening to all voices."]],"Equal and fair are not always the same. Fairness depends on what we value."),
 P("All dogs are animals. Fido is a dog. So…",["Fido is an animal","Fido is a cat","All animals are dogs"],"If the starting facts are true, this follows. Watch for the tricky mistake “All animals are dogs”. That does not follow."),
 P("A friend says: “Everyone knows cats are better than dogs.” What is the thinking problem?",["It is an opinion stated like a fact, and “everyone” is not true","It is a fact","Cats are not animals"],"Opinions are welcome. We can say “I think” and give reasons."),
 T("Pick a big question (what makes a good friend? what is fairness? what do we owe the planet?) and write your answer with one reason. Then imagine someone who disagrees: what is their reason?","Your reason matters. So does theirs.")]),
L("seeds","🌻","Seeds and soil","Put it all together: choose a seed, feed it, and take one small step each day.",["thinking","courage","creativity"],
 "A seed needs soil, water, light and time. So do I.",
 "Ask your child about their seed. How can the family help it grow? Check in again in a week.",[
 S(["l","You have met your two voices, your feelings, your questions, your wonder and your roots. Now we plant."],["q","Plant what?"],["l","One seed. A goal, a habit, a way of being. And a plan for feeding it."]),
 So("Which nutrient helps the seed “be a good friend”?",[["🌱","Helps it grow"],["🥀","Not so much"]],[["👂","Listening",0],["💛","Gratitude",0],["🤝","Respect",0],["🧭","Owning my mistakes",0],["🙈","Ignoring how others feel",1],["🏆","Always having to win",1]],"Seeds grow in kind soil. Listening, gratitude, respect and ownership all feed friendship."),
 P("What is the best way to grow a seed like “get better at drawing”?",["A small step every day, even five minutes","One huge effort and then stop","Wait until I feel perfectly ready"],"Small steps taken often beat big efforts taken rarely."),
 E("Who could help your seed grow?",[["A friend","Friends can practice with you and cheer you on."],["A family member","Family can give time, stories and encouragement."],["A teacher or mentor","Someone further along the path can show shortcuts."],["Me, as my own kind coach","Talk to yourself like you would to a friend you believe in."]],"Seeds grow better with support. Asking for help is part of growing."),
 T("Plan your seed. What is it? What is one tiny action you will do each day? Who can help?","Seed: …  Small step: …  Helper: …")])
];
const PATH_ID="garden";

const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const D=()=>A().D(),save=()=>{try{A().save()}catch(e){}};
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const say=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
const tone=f=>{try{A().tone(f,.12,.06)}catch(e){}};
const sfx=(k,...a)=>{try{if(window.GTAudio&&window.GTAudio[k])window.GTAudio[k](...a)}catch(e){}};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const WHO={l:{e:"🕯️",n:"Lumen",c:"lumen"},q:{e:"🦊",n:"Querel",c:"querel"}};
const NUTR=[["thinking","🧠","Clear thinking"],["curiosity","🔍","Curiosity"],["wonder","🌌","Wonder"],["gratitude","💛","Gratitude"],["love","💗","Love"],["respect","🤝","Respect"],["acceptance","🤲","Acceptance"],["ownership","🧭","Ownership"],["family","🌳","Family"],["creativity","🎨","Creativity"],["courage","🦁","Courage"]];
const MAXNOTE=600,MAXNOTES=300;
const BY={};LESSONS.forEach(l=>BY[l.id]=l);
const G=()=>{const d=D(),x=d.garden=d.garden||{};x.n=x.n||{};x.seeds=x.seeds||{};if(!Array.isArray(x.notes))x.notes=[];return x};
const doneN=id=>((G().n[id])||{}).n||0;
let CUR=null;
const head=t=>'<div class="qbar"><button class="qbtn" id="ig-back" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">'+t+"</h2></div>";
const msg=t=>{const e=$("#ig-msg");if(e)e.textContent=t};
const back=()=>{try{A().go("play")}catch(e){}};

/* ---------- getting a card ready ---------- */
function prep(c){
  if(c.t==="pick")return Object.assign({},c,{opts:shuf(c.o.map((t,i)=>({t,ok:i===0})))});
  if(c.t==="sort"){
    const by=[0,1].map(k=>shuf(c.items.filter(x=>x[2]===k))),take=[];let i=0;
    while(take.length<8&&(by[0].length||by[1].length)){const k=i++%2;if(by[k].length)take.push(by[k].shift())}
    return Object.assign({},c,{list:shuf(take),k:0});
  }
  if(c.t==="order"){
    let tiles=c.steps.map((s,i)=>({s,i})),tries=0;
    do{tiles=shuf(tiles)}while(tiles.every((x,k)=>x.i===k)&&++tries<6);
    return Object.assign({},c,{tiles,at:0});
  }
  return Object.assign({},c);
}
function open(id){
  const def=BY[id];if(!def||!$("#view"))return;
  CUR={def,cards:def.cards.concat([{t:"seed"}]).map(prep),i:0,slips:0,locked:false,seen:0};
  screen();
}
function screen(){
  const S=CUR,v=$("#view");if(!S||!v)return;
  v.innerHTML=head(esc(S.def.e+" "+S.def.title))+'<div class="ml-dots" id="ig-dots" aria-hidden="true">'+S.cards.map((c,k)=>'<i class="'+(k<S.i?"on":k===S.i?"now":"")+'"></i>').join("")+'</div><div class="ig-card" id="ig-card"></div><p class="center ml-msg" id="ig-msg" role="status" aria-live="polite"></p><div class="ml-nx" id="ig-nx"></div>';
  $("#ig-back").onclick=back;
  card();
}
function nextBtn(why){
  const S=CUR,last=S.i>=S.cards.length-1;
  S.locked=true;
  $("#ig-nx").innerHTML='<button class="big" id="ig-go" type="button">'+(last?"Finish ⭐":"Next ▶")+"</button>";
  const go=$("#ig-go");go.onclick=()=>{if(last)finish();else{S.i++;card()}};
  try{go.focus({preventScroll:true})}catch(e){}
}
function card(){
  const S=CUR,c=S.cards[S.i],box=$("#ig-card");if(!c||!box)return;
  S.locked=false;S.seen=0;msg("");$("#ig-nx").innerHTML="";
  $$("#ig-dots i").forEach((d,k)=>{d.className=k<S.i?"on":k===S.i?"now":""});
  ({story:storyCard,pick:pickCard,explore:exploreCard,sort:sortCard,order:orderCard,think:thinkCard,seed:seedCard})[c.t](c,box);
  try{window.scrollTo(0,0)}catch(e){}
}
function bubble(w,text,k){
  const p=WHO[w]||WHO.l;
  return '<div class="ig-b ig-'+p.c+'" style="animation-delay:'+(k*(reduced()?0:.35))+'s"><span class="ig-av" aria-hidden="true">'+p.e+'</span><div class="ig-t"><span class="ig-name">'+p.n+"</span>"+esc(text)+"</div></div>";
}

/* ---------- card kinds ---------- */
function storyCard(c,box){
  box.innerHTML=c.l.map((x,k)=>bubble(x[0],x[1],k)).join("");
  say(c.l.map(x=>(WHO[x[0]]||WHO.l).n+" says. "+x[1]).join(" "));
  nextBtn();
}
function pickCard(c,box){
  box.innerHTML=(c.b?bubble(c.b[0],c.b[1],0):"")+'<div class="q-card ml-q"><b>'+esc(c.q)+'</b></div><div class="ml-opts">'+c.opts.map((o,i)=>'<button type="button" class="chip ml-opt" data-i="'+i+'">'+esc(o.t)+"</button>").join("")+"</div>";
  say(c.q);
  $$(".ml-opt",box).forEach(b=>b.onclick=()=>{
    if(CUR.locked)return;
    const o=c.opts[+b.dataset.i];
    if(o.ok){b.classList.add("ml-right");$$(".ml-opt",box).forEach(x=>x.disabled=true);tone(660);msg("✨ "+c.why);say(c.why);sfx("cue","done");nextBtn()}
    else{CUR.slips++;b.classList.add("ml-no");b.disabled=true;tone(220);msg("Not quite. Think again, you have got this. 💪")}
  });
}
function exploreCard(c,box){
  box.innerHTML='<div class="q-card ml-q"><b>'+esc(c.q)+'</b><small class="ml-prog">There is no wrong answer here. Tap as many as you like.</small></div><div class="ml-opts">'+c.o.map((o,i)=>'<div><button type="button" class="chip ml-opt ig-ex" data-i="'+i+'" aria-expanded="false">'+esc(o[0])+'</button><p class="ig-note" id="ig-n'+i+'" hidden>'+esc(o[1])+"</p></div>").join("")+"</div>";
  say(c.q);
  $$(".ig-ex",box).forEach(b=>b.onclick=()=>{
    const i=+b.dataset.i,n=$("#ig-n"+i);n.hidden=false;b.classList.add("ml-right");b.setAttribute("aria-expanded","true");tone(520);say(c.o[i][1]);
    CUR.seen=Math.max(CUR.seen,1);
    if(!$("#ig-go")){msg("✨ "+c.why);nextBtn()}
  });
}
function sortCard(c,box){
  const it=c.list[c.k];
  box.innerHTML='<div class="q-card ml-q"><b>'+esc(c.q)+'</b><small class="ml-prog">'+(c.k+1)+" of "+c.list.length+'</small><span class="ml-big" aria-hidden="true">'+esc(it[0])+'</span><b class="ml-item">'+esc(it[1])+'</b></div><div class="ml-bins">'+c.bins.map((b,i)=>'<button type="button" class="chip ml-bin" data-i="'+i+'"><span aria-hidden="true">'+esc(b[0])+"</span> "+esc(b[1])+"</button>").join("")+"</div>";
  say((c.k===0?c.q+" ":"")+it[1]);
  $$(".ml-bin",box).forEach(b=>b.onclick=()=>{
    if(CUR.locked)return;
    if(+b.dataset.i===it[2]){
      CUR.locked=true;b.classList.add("ml-right");tone(660);msg("Yes! "+it[1]+" goes with “"+c.bins[it[2]][1]+"”.");
      setTimeout(()=>{if(!CUR||CUR.cards[CUR.i]!==c)return;c.k++;if(c.k<c.list.length){CUR.locked=false;sortCard(c,box);msg("")}else{msg("✨ "+c.why);say(c.why);sfx("cue","done");nextBtn()}},reduced()?400:900);
    }else{CUR.slips++;tone(220);msg("Hmm, think again. Which one fits? 🤔")}
  });
}
function orderCard(c,box){
  const paint=()=>{
    box.innerHTML='<div class="q-card ml-q"><b>'+esc(c.q)+'</b></div><ol class="ml-placed">'+c.steps.slice(0,c.at).map((s,k)=>'<li><span aria-hidden="true">'+esc(s[0])+"</span> "+(k+1)+". "+esc(s[1])+"</li>").join("")+'</ol><div class="ml-steps">'+c.tiles.filter(t=>t.i>=c.at).map(t=>'<button type="button" class="chip ml-step" data-i="'+t.i+'"><span aria-hidden="true">'+esc(t.s[0])+"</span> "+esc(t.s[1])+"</button>").join("")+"</div>";
    $$(".ml-step",box).forEach(b=>b.onclick=()=>{
      if(CUR.locked)return;
      if(+b.dataset.i===c.at){c.at++;tone(520+c.at*40);if(c.at>=c.steps.length){paint();msg("✨ "+c.why);say(c.why);sfx("cue","done");nextBtn()}else{paint();msg("Good. What comes next?")}}
      else{CUR.slips++;tone(220);msg(c.at===0?"Not the first one. What comes first? 🤔":"Not yet. What comes next? 🤔")}
    });
  };
  paint();say(c.q);
}
function thinkCard(c,box){
  box.innerHTML='<div class="q-card ml-q"><span class="ml-big" aria-hidden="true">🕯️</span><b>'+esc(c.q)+'</b><small class="ml-prog">'+esc(c.hint||"")+'</small></div><label class="sr-only" for="ig-ta">Your thoughts</label><textarea id="ig-ta" class="ig-ta" maxlength="'+MAXNOTE+'" rows="5" placeholder="Write here, or just think about it and tap Skip."></textarea><div class="ig-count muted" id="ig-count">0 / '+MAXNOTE+'</div><label class="ig-share"><input type="checkbox" id="ig-share"> Share this with my grown-up</label><p class="muted ig-priv">Your journal stays on this device. Only notes you choose to share can be seen by a grown-up.</p><div class="row"><button class="big" id="ig-save" type="button" disabled>Save to my journal 🌱</button><button class="ghost" id="ig-skip" type="button">Skip</button></div>';
  say(c.q);
  const ta=$("#ig-ta"),sv=$("#ig-save");
  ta.oninput=()=>{$("#ig-count").textContent=ta.value.length+" / "+MAXNOTE;sv.disabled=ta.value.trim().length<3};
  sv.onclick=()=>{
    const t=ta.value.trim().slice(0,MAXNOTE);if(t.length<3)return;
    const g=G(),k=CUR.def.id+"|"+c.q,i=g.notes.findIndex(n=>n.k===k),n={k,l:CUR.def.id,q:c.q,t,share:!!$("#ig-share").checked,at:Date.now()};
    if(i>=0)g.notes[i]=n;else g.notes.push(n);
    if(g.notes.length>MAXNOTES)g.notes=g.notes.slice(-MAXNOTES);
    save();tone(660);sfx("cue","done");
    ta.disabled=true;sv.disabled=true;$("#ig-skip").hidden=true;$("#ig-share").disabled=true;
    msg("Saved to your journal. 🌱");say("Saved to your journal.");nextBtn();
  };
  $("#ig-skip").onclick=()=>{msg("That is okay. Thinking counts too.");nextBtn()};
}
function seedCard(c,box){
  const def=CUR.def,planted=!!G().seeds[def.id];
  box.innerHTML='<div class="q-card ml-q"><span class="ml-big" aria-hidden="true">'+(planted?"🌻":"🌰")+'</span><small class="ml-prog">Your seed from this lesson</small><b>'+esc(def.seed)+'</b></div><div class="row"><button class="big" id="ig-plant" type="button"'+(planted?" disabled":"")+">"+(planted?"Already planted 🌻":"Plant it in my garden 🌱")+"</button></div>";
  say("Your seed. "+def.seed);
  if(planted){nextBtn();return}
  $("#ig-plant").onclick=e=>{
    G().seeds[def.id]=Date.now();save();tone(660);sfx("cue","done");
    e.currentTarget.disabled=true;e.currentTarget.textContent="Planted 🌱";$(".ml-big",box).textContent="🌱";msg("Your seed is in the soil. Come back and see it grow.");nextBtn();
  };
}

/* ---------- finishing ---------- */
function finish(){
  const S=CUR,def=S.def,d=D(),g=G(),r=g.n[def.id]=g.n[def.id]||{n:0,best:null},first=r.n===0,prev=r.best;
  r.n++;if(r.best==null||S.slips<r.best)r.best=S.slips;
  let extra="";
  if(first){d.stars=(d.stars||0)+1;extra=" +1 ⭐";try{A().chrome()}catch(e){}}
  save();try{A().confetti()}catch(e){}
  const better=!first&&prev!=null&&S.slips<prev,left=LESSONS.filter(l=>!doneN(l.id)).length;
  const line=first?"You finished “"+def.title+"”!"+extra:better?"Even clearer than last time! 🌱":"Nice practice. Every time you come back you notice more. 🌱";
  const feeds=def.n.map(k=>NUTR.find(x=>x[0]===k)).filter(Boolean).map(x=>x[1]+" "+x[2]).join(" · ");
  $("#view").innerHTML=head(esc(def.e+" "+def.title))+'<div class="q-card ml-q ml-end"><span class="ml-big" aria-hidden="true">🌻</span><b>'+esc(line)+'</b><small class="ml-prog">This lesson fed: '+esc(feeds)+"</small></div>"+bubble("l",left?"Come back whenever you are ready. Your garden grows one lesson at a time.":"You have walked the whole path. Your garden has every kind of nutrient now. Keep tending it.",0)+'<p class="muted ig-help">If something in this lesson brought up a big feeling, tell a grown-up you trust. That is a strong thing to do.</p><div class="ml-nx"><button class="big" id="ig-garden" type="button">See my garden 🌱</button><div class="center"><button class="ghost" id="ig-again" type="button">Play again ↻</button> <button class="ghost" id="ig-home" type="button">Back</button></div></div>';
  $("#ig-back").onclick=$("#ig-home").onclick=back;
  $("#ig-again").onclick=()=>open(def.id);
  $("#ig-garden").onclick=garden;
  say(line);
  try{const Ls=window.GTLessons;if(Ls&&Ls.complete)Ls.complete(def.id)}catch(e){}
}

/* ---------- the garden ---------- */
const stage=(n,max)=>!n?"🌰":n>=max?"🌻":n/max>=.5?"🌿":"🌱";
function levels(g){
  g=g||G();
  return NUTR.map(([k,e,l])=>{const ls=LESSONS.filter(x=>x.n.includes(k)),n=ls.filter(x=>((g.n[x.id])||{}).n>=1).length;return {k,e,l,n,max:ls.length,s:stage(n,ls.length)}});
}
function garden(){
  const g=G(),v=$("#view");if(!v)return;
  g.seen=true;save();
  const lv=levels(g),seeds=LESSONS.filter(l=>g.seeds[l.id]),notes=g.notes.slice().reverse();
  v.innerHTML=head("🌱 My Inner Garden")+bubble("l","This is your garden. Each lesson feeds the soil, and each seed you plant is yours.",0)+'<div class="ig-plots">'+lv.map(x=>'<div class="ig-plot" aria-label="'+esc(x.l)+": "+x.n+" of "+x.max+' lessons"><span class="ig-pe" aria-hidden="true">'+x.s+'</span><b>'+esc(x.e+" "+x.l)+"</b><small>"+x.n+" of "+x.max+"</small></div>").join("")+"</div>"+
   "<h3>Seeds I planted</h3>"+(seeds.length?'<ul class="ig-seeds">'+seeds.map(l=>"<li><span aria-hidden=\"true\">"+l.e+"</span> "+esc(l.seed)+"</li>").join("")+"</ul>":'<p class="muted">No seeds yet. Finish a lesson to plant one.</p>')+
   "<h3>My journal</h3><p class=\"muted ig-priv\">Your journal stays on this device. A grown-up can only see notes you choose to share.</p>"+(notes.length?notes.map((n,i)=>'<div class="ig-note-card"><small class="muted">'+esc((BY[n.l]||{title:n.l==="walk"?"Pet walk":""}).title)+" · "+esc(new Date(n.at).toLocaleDateString())+'</small><p><i>'+esc(n.q)+"</i></p><p>"+esc(n.t)+'</p><div class="row"><button class="ghost" data-sh="'+esc(n.k)+'" type="button">'+(n.share?"Shared with my grown-up ✓":"Share with my grown-up")+'</button><button class="ghost danger" data-del="'+esc(n.k)+'" type="button">Delete</button></div></div>').join(""):'<p class="muted">Nothing here yet. Save a thought from a lesson and it will appear here.</p>');
  $("#ig-back").onclick=back;
  $$("[data-sh]",v).forEach(b=>b.onclick=()=>{const n=g.notes.find(x=>x.k===b.dataset.sh);if(n){n.share=!n.share;save();garden()}});
  $$("[data-del]",v).forEach(b=>b.onclick=()=>{if(!window.confirm("Delete this note?"))return;g.notes=g.notes.filter(x=>x.k!==b.dataset.del);save();garden()});
}

/* ---------- Grown-ups: progress, shared notes and conversation starters ---------- */
function guSection(){
  const a=A(),S=a.S(),ps=S.profiles||[];
  const rows=ps.map(p=>{
    const g=((S.data||{})[p.id]||{}).garden||{n:{},seeds:{},notes:[]},n=Object.keys(g.n||{}).filter(k=>BY[k]&&g.n[k].n>=1).length,lv=levels({n:g.n||{}});
    const shared=(g.notes||[]).filter(x=>x.share).slice().reverse().slice(0,10);
    return '<div class="item"><b>'+esc((p.avatar||"")+" "+(p.name||""))+"</b> · "+n+" of "+LESSONS.length+" lessons<br><span aria-label=\"Garden\">"+lv.map(x=>x.s+" "+x.e).join("  ")+"</span>"+(shared.length?'<div class="muted" style="margin-top:6px">Shared with you:</div>'+shared.map(x=>'<p style="margin:4px 0"><small class="muted">'+esc((BY[x.l]||{title:x.l==="walk"?"Pet walk":""}).title)+" · "+esc(new Date(x.at).toLocaleDateString())+"</small><br><i>"+esc(x.q)+"</i><br>"+esc(x.t)+"</p>").join(""):'<div class="muted" style="margin-top:6px">No notes shared yet. Journals stay private unless your child chooses to share a note.</div>')+"</div>";
  }).join("");
  return '<h3>🌱 Inner Garden progress</h3><div class="card" id="ig-gu"><p>The Inner Garden is a path for ages 9 and up with two guides, Lumen (calm, curious questions) and Querel (the quick, tricky thoughts). It covers thinking, feelings, curiosity, wonder, gratitude, love, respect, acceptance, ownership, family, creativity and courage. Lessons have no timers, lives or scores that go down.</p>'+rows+'<details style="margin-top:10px"><summary>Conversation starters for each lesson</summary><ul>'+LESSONS.map(l=>"<li><b>"+esc(l.e+" "+l.title)+"</b>: "+esc(l.talk)+"</li>").join("")+'</ul></details><p class="muted">Not a substitute for professional help. If a child seems overwhelmed or unsafe, please reach out to a doctor, counselor or other trusted professional.</p></div>';
}
function inject(){
  const v=$("#view"),gu=v&&v.querySelector(".gu");
  if(!gu||gu.querySelector("#ig-gu")||!A()||!A().S)return;
  const hs=[...gu.querySelectorAll("h3")],an=hs.find(h=>/Activity/.test(h.textContent))||hs.find(h=>/^Your data/.test(h.textContent));
  if(!an)return;
  an.insertAdjacentHTML("beforebegin",guSection());
}

/* ---------- styles ---------- */
function css(){
  if($("#ig-css"))return;
  const s=document.createElement("style");s.id="ig-css";
  s.textContent=
".ig-b{display:flex;gap:10px;align-items:flex-start;margin:12px 0;animation:igIn .35s both}.ig-av{font-size:2rem;flex:none;line-height:1}"+
".ig-t{border-radius:16px;padding:10px 14px;font-weight:600;line-height:1.4;min-width:0}.ig-name{display:block;font-size:.75rem;opacity:.7;font-weight:800}"+
".ig-lumen .ig-t{background:#fef3c7;border:2px solid #fcd34d;color:#3b2f10}.ig-querel .ig-t{background:#ede9fe;border:2px solid #c4b5fd;color:#2e1f5e}"+
"@keyframes igIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}body.reduce .ig-b{animation:none}"+
".ig-note{margin:6px 4px 0;padding:8px 12px;border-radius:12px;background:#f1f5f9;font-weight:600}"+
".ig-ta{width:100%;box-sizing:border-box;border-radius:14px;border:2px solid #cbd5e1;padding:10px;font:inherit;margin-top:8px}.ig-share{display:block;margin:8px 0}.ig-priv{font-size:.85rem}.ig-count{text-align:right;font-size:.8rem}"+
".ig-plots{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:12px 0}.ig-plot{background:#f0fdf4;border:2px solid #bbf7d0;border-radius:16px;padding:10px;text-align:center}.ig-plot b{display:block}.ig-pe{display:block;font-size:2.2rem}"+
".ig-seeds{list-style:none;padding:0;display:flex;flex-direction:column;gap:6px}.ig-seeds li{background:#fef9c3;border-radius:12px;padding:8px 12px;font-weight:600}"+
".ig-note-card{background:#fff;border:2px solid #e2e8f0;border-radius:14px;padding:10px;margin:8px 0}.ig-help{font-size:.9rem;text-align:center;margin:10px 0}"+
".ig-ex.ml-right{background:#ddd6fe;border-color:#8b5cf6}";
  document.head.appendChild(s);
}

/* ---------- plugging into Lessons ---------- */
let reg=false;
function regLessons(){
  const Ls=window.GTLessons;if(reg||!Ls||!Ls.addStep||!Ls.addPath)return reg;
  LESSONS.forEach(l=>Ls.addStep({id:l.id,title:l.title,e:l.e,why:l.why,dom:"mind",tiers:["e"],done:()=>doneN(l.id)>=1,go:()=>open(l.id)}));
  Ls.addStep({id:"ig_garden",title:"My Inner Garden",e:"🌱",why:"See what you have grown, your seeds and your journal.",dom:"mind",tiers:["e"],done:()=>!!G().seen,go:()=>garden()});
  Ls.addPath({id:PATH_ID,title:"The Inner Garden",e:"🌱",color:"#fcd34d",blurb:"With Lumen and Querel: thinking, feelings, wonder, love, ownership and more.",tiers:["e"],steps:LESSONS.map(l=>l.id).concat(["ig_garden"])});
  reg=true;return true;
}
function start(){
  css();
  let n=0;const iv=setInterval(()=>{if(regLessons()||++n>50)clearInterval(iv)},100);regLessons();
  const v=$("#view");if(v){new MutationObserver(inject).observe(v,{childList:true});inject()}
}
window.GTInnerGarden={open,garden,lessons:()=>LESSONS.map(l=>l.id),data:LESSONS,nutrients:NUTR,levels,register:regLessons};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
