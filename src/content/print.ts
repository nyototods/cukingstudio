import book from "./images/book.json";
import posters from "./images/posters.json";

const info = [
  { title: "Hadir Kembali, loud", note: "Chitato, constructivist collage", alt: "Collage poster of a Chitato snack bag bursting through torn red, black and yellow paper" },
  { title: "Hadir Kembali, quiet", note: "Same snack, Swiss grid", alt: "The same Chitato snack bag on a clean grid with large black and red type" },
  { title: "It's Not Worth It", note: "Anti-drug poster", alt: "Illustration of a person lying in a bathtub filled with pills" },
  { title: "Misteri Jalan Gombel", note: "Horror lettering", alt: "Cracked purple 3D letters reading Misteri Jalan Gombel, glowing in the dark" },
  { title: "Ranggawarsita Museum", note: "Infographic", alt: "Torn-paper infographic about why young people skip the Ranggawarsita museum" },
];

export const postersIntro = "All class assignments, no real clients. Paste, grids, pills and one haunted street in Semarang.";

export const posterList = posters.map((image, i) => ({ image, ...info[i] }));

export const photoBook = {
  title: "Sisi Tenang Pesisir",
  meta: "Photo book, class assignment, 2026",
  text: "The Quiet Side of the Coast. Mornings with the fishermen of Tambaklorok, Semarang. I took the photos, wrote the words and laid out every page.",
  pages: book,
};
