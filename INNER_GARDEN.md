# The Inner Garden (ages 9 and up)

A path of fifteen thoughtful lessons with two guides. It is for Explorers (9+), and every path in Glimmer Trail stays open to everyone, so younger children can find it under "More paths to explore".

## The idea

- **Lumen** (🕯️) is the calm, curious voice. Lumen asks questions: "How do I know that?", "What is another way to see this?"
- **Querel** (🦊) is the quick, clever, tricky voice that whispers "what if" and "I bet". Querel is never a villain. Querel is part of everyone. The lessons teach how to listen, check and choose.
- **Feelings are energy in motion.** The word emotion comes from a Latin word meaning "to move out". Feelings are the weather and the soil of the mind. Ideas, goals and values are the seeds. What we do with the energy helps decide what grows.
- **The garden.** Each lesson feeds some "nutrients" (clear thinking, curiosity, wonder, gratitude, love, respect, acceptance, ownership, family, creativity, courage) and ends with a seed the child plants. The garden screen shows how each nutrient is growing (a seed, a sprout, a plant, a flower), the planted seeds, and the child's private journal.

## The lessons

| # | Lesson | Nutrients | What it is about |
|---|--------|-----------|------------------|
| 1 | 🕯️ Meet Lumen and Querel | thinking, curiosity | Two voices, one garden: how thoughts, feelings and seeds fit together. |
| 2 | 🌊 Energy in motion | acceptance, courage | Feelings are messages. Learn to name them, ride them and choose what to do. |
| 3 | 🕵️ The tricky-thought detective | thinking, acceptance | Spot the thinking tricks Querel loves, and answer them with better questions. |
| 4 | 🔭 Fact or story? | thinking, curiosity | Separate what you can see from what you add, and check claims before you believe them. |
| 5 | ❓ Better questions | curiosity, thinking | Questions are doors. Learn to ask the kind that open things up. |
| 6 | 🌌 Wonder and the bigger picture | wonder, gratitude | Awe makes the world bigger and our worries smaller. Practice noticing it. |
| 7 | 💛 Gratitude | gratitude, love | Noticing what is already good, who helped, and how to say thank you so it lands. |
| 8 | 💗 Love in action | love, respect | Love is a feeling and also something we do: attention, kindness and showing up. |
| 9 | 🤝 Respect and acceptance | respect, acceptance | Accept what is without approving of everything, and respect people even when you disagree. |
| 10 | 🧭 Ownership and repair | ownership, courage | Own your part, repair what you can, and learn. Power comes from owning what is yours. |
| 11 | 🌳 Family and roots | family, gratitude | Families come in many shapes. Their stories, care and teamwork are roots. |
| 12 | 🎨 Creative seeds | creativity, courage | Creativity grows from play, mess and rough drafts. Learn to keep going. |
| 13 | 🦁 Courage and “not yet” | courage, ownership | Fear is energy. Courage is a small next step. Mistakes are information. |
| 14 | ⚖️ Big questions | thinking, respect, wonder | Some questions do not have one right answer. Practice giving reasons and listening. |
| 15 | 🌻 Seeds and soil | thinking, courage, creativity | Put it all together: choose a seed, feed it, and take one small step each day. |

## How a lesson plays

Each lesson is a short set of cards. Kinds of cards: a conversation between the guides, pick the best answer (a wrong tap says to try again, a right one says why), sort into two groups, put steps in order, an "explore" card with no wrong answer (each choice opens a short thought), a reflection card (write or just think, and skip is always fine) and the seed card. There are no timers, no lives and no score that goes down. The first finish of each lesson gives +1 star, like the Mini Lessons. Everything can be read aloud.

## Privacy and safety

- Reflections are saved only on this device, in the explorer's own journal (`d.garden.notes`). A grown-up can only see a note the child chooses to share (Share with my grown-up). The child can unshare or delete any note.
- Grown-ups, Progress, "Inner Garden progress": each explorer's garden, any shared notes, and a conversation starter for every lesson.
- Every lesson ends with a reminder to tell a trusted grown-up if something brought up a big feeling. The lessons are not therapy, medical or professional advice.
- Examples of tricky thoughts ("I am just stupid", "They must hate me") appear only as the thing Querel says and are always followed by a better question.
- Family lessons name many kinds of families and say what to do if home is hard or unsafe.

## Where things live

- `innergarden.js`: the lessons (`LESSONS`), the card player, the garden screen, the Grown-ups card and the registration with `GTLessons.addStep` and `addPath`. Saved in `d.garden`: `n` (lesson counts and fewest slips), `seeds` (planted seeds), `notes` (journal), `seen`.
- Lesson ids start `ig_`. The path id is `garden`. To add a lesson, add one `L("id","emoji","Title","why",[nutrients],"seed","talk",[cards])` entry. Card helpers: `S` (story), `P` (pick), `E` (explore), `So` (sort), `O` (order), `T` (think).

## Next steps

- A "Two Voices" quest in Mind Meadow and in the adventure levels, so the guides can be met in the world.
- Lumen and Querel in the pet walk: at dusk the pet asks "What would Lumen ask about this?", using the walk ideas in the Adventure Workshop.
- More lessons and tricky thoughts made with the local AI (Adventure Workshop), always reviewed by a grown-up before a child sees them.
