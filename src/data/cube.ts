export type Axis = "x" | "y" | "z";

export interface Face {
  key: string;
  axis: Axis;
  layer: 1 | -1;
  color: string;
}

export const faces: Face[] = [
  { key: "U", axis: "y", layer: 1, color: "#fafafa" },
  { key: "D", axis: "y", layer: -1, color: "#ffda12" },
  { key: "L", axis: "x", layer: -1, color: "#ff7409" },
  { key: "R", axis: "x", layer: 1, color: "#ef2037" },
  { key: "F", axis: "z", layer: 1, color: "#00ba71" },
  { key: "B", axis: "z", layer: -1, color: "#1060ef" },
];
