export const CUBE_FACES = [
    { name: "FRONT", rotation: "rotateY(0deg)" },
    { name: "BACK", rotation: "rotateY(180deg)" },
    { name: "LEFT", rotation: "rotateY(-90deg)" },
    { name: "RIGHT", rotation: "rotateY(90deg)" },
    { name: "TOP", rotation: "rotateX(90deg)" },
    { name: "BOTTOM", rotation: "rotateX(-90deg)" },
] as const;
