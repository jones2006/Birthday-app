export const posterLayout = {
  aspectRatio: 1066 / 1600,

  exportWidth: 1066,
  exportHeight: 1600,

  // STUDENT PHOTO
  photo: {
    top: 0.194,
    left: 0.295,
    size: 0.41,
    clipBottom: 0.435,
  },

  // STUDENT NAME
  name: {
    top: 0.445,
    left: 0.315,
    width: 0.37,
    height: 0.038,
    fontSize: 0.045,
    color: "#323232",
  },

  // ACADEMIC YEAR
  year: {
    top: 0.4,
    left: 0.765,
    width: 0.125,
    height: 0.028,
    fontSize: 0.026,
    color: "#323232",
  },
} as const;
