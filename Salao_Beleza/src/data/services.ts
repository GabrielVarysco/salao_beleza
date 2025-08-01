import babyliss from "../assets/babyliss.jpg"
import blonde from "../assets/blonde.jpeg"
import buco from "../assets/buco.png"
import dicolore from "../assets/dicolore.png"
export interface Service {
    id: string;
    name: string;
    description: string;
    price: number;
    duration: number;
    image: string
}

export const SERVICES: Service[] = [
  {
    id: "baby-liss",
    name: "Baby liss",
    description: "",
    price: 80,
    duration: 30,
    image: babyliss
  },
  {
    id: "buco",
    name: "Buço",
    description: "",
    price: 10,
    duration: 5,
    image: buco
  },
  {
    id: "cabelo-loiro",
    name: "Cabelo loiro",
    description: "",
    price: 36,
    duration: 60,
    image: blonde
  },
  {
    id: "colocacao-dicolore",
    name: "Coloração dicolore",
    description: "",
    price: 100,
    duration: 55,
    image: dicolore
  }
];