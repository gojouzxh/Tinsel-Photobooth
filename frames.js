/* Frame designs for the result page.
   Each frame is a PNG with see-through photo windows.
   w, h  = size of the PNG in pixels
   win   = [x, y, width, height] of every photo window, in PNG pixels (top to bottom)
   A frame shows up on the result page when its number of windows divides the number of photos:
     3 photos: 3 windows | 6 photos: 3 or 6 windows | 8 photos: 4 or 8 windows
   To add a design: put the PNG in frames/ and add one entry here. */
const FRAMES = [
  {
    id: "memories",
    name: "Memories",
    src: "frames/memories.png",
    w: 388,
    h: 1158,
    win: [
      [31, 32, 327, 225],
      [31, 270, 327, 225],
      [32, 508, 327, 238],
      [32, 759, 327, 217],
    ],
  },
  {
    id: "cherry",
    name: "Cherry",
    src: "frames/cherry.png",
    w: 357,
    h: 1080,
    win: [
      [25, 30, 305, 210],
      [25, 252, 305, 210],
      [25, 474, 305, 222],
      [25, 709, 305, 202],
    ],
  },
  {
    id: "film",
    name: "Film",
    src: "frames/film.png",
    w: 302,
    h: 826,
    win: [
      [36, 29, 239, 155],
      [36, 200, 239, 156],
      [36, 372, 239, 156],
      [36, 544, 239, 156],
    ],
  },
  {
    id: "polaroid",
    name: "Polaroid",
    src: "frames/polaroid.png",
    w: 537,
    h: 1249,
    win: [
      [124, 339, 291, 236],
      [123, 586, 293, 226],
      [122, 834, 291, 226],
    ],
  },
  {
    id: "ticket",
    name: "Ticket",
    src: "frames/ticket.png",
    w: 527,
    h: 1117,
    win: [
      [43, 199, 301, 250],
      [45, 457, 299, 249],
      [47, 713, 299, 250],
    ],
  },
];