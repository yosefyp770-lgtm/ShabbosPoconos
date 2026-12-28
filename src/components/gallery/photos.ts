export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
  /** Pixel size of the file, so the enlarged view keeps its true shape. */
  width: number;
  height: number;
}

export interface GallerySection {
  title: string;
  /** Each row fills the page width, with its photos at one shared height. */
  rows: GalleryPhoto[][];
}

export const GALLERY: GallerySection[] = [
  {
    title: "The Hotel",
    rows: [
      [
        {
          src: "/images/home/hotel-sign.jpg",
          alt: "The Bushkill Inn's entrance sign, with the hotel behind it",
          caption: "Arriving at the Bushkill Inn",
          width: 1012,
          height: 904,
        },
        {
          src: "/images/home/lobby.jpg",
          alt: "Calla lilies in the hotel lobby",
          caption: "The lobby",
          width: 939,
          height: 1262,
        },
      ],
      [
        {
          src: "/images/gallery/lobby-wall.jpg",
          alt: "The lobby water wall with the Bushkill name on it",
          caption: "The lobby water wall",
          width: 1402,
          height: 856,
        },
        {
          src: "/images/home/hotel-atrium.jpg",
          alt: "The hotel's glass atrium seen from outside",
          caption: "The glass atrium",
          width: 940,
          height: 931,
        },
      ],
    ],
  },
  {
    title: "Dining & Ballrooms",
    rows: [
      [
        {
          src: "/images/gallery/dining-room.jpg",
          alt: "Round tables set for a meal under a crystal chandelier",
          caption: "The dining room",
          width: 970,
          height: 740,
        },
        {
          src: "/images/gallery/banquet.jpg",
          alt: "Long tables with gold tablecloths in front of tall windows",
          caption: "Set for a banquet",
          width: 970,
          height: 974,
        },
      ],
      [
        {
          src: "/images/home/dining.jpg",
          alt: "Fresh flowers and glasses on a set table",
          caption: "A table by the podium",
          width: 1012,
          height: 904,
        },
        {
          src: "/images/gallery/ballroom.jpg",
          alt: "A ballroom with a lit wooden ceiling and rows of tables",
          caption: "One of the ballrooms",
          width: 915,
          height: 1074,
        },
      ],
    ],
  },
  {
    title: "Guest Rooms",
    rows: [
      [
        {
          src: "/images/gallery/guest-room.jpg",
          alt: "A guest room with two queen beds",
          caption: "A room with two queen beds",
          width: 1312,
          height: 974,
        },
        {
          src: "/images/gallery/bathroom.jpg",
          alt: "A guest bathroom with two sinks and a wide mirror",
          caption: "A guest bathroom",
          width: 1312,
          height: 974,
        },
      ],
    ],
  },
  {
    title: "Pool & Grounds",
    rows: [
      [
        {
          src: "/images/gallery/indoor-pool.jpg",
          alt: "The indoor pool under a slanted glass roof",
          caption: "The indoor pool",
          width: 1380,
          height: 1078,
        },
      ],
      [
        {
          src: "/images/gallery/cottages.jpg",
          alt: "A row of wooden cottages with trees behind them",
          caption: "Cottages on the grounds",
          width: 1165,
          height: 1078,
        },
        {
          src: "/images/gallery/cottage-porch.jpg",
          alt: "Steps leading up to a cottage porch",
          caption: "A cottage porch",
          width: 765,
          height: 1029,
        },
      ],
    ],
  },
];
