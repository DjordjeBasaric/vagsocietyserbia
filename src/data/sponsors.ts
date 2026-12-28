/**
 * Lista sponzora — samo dodaj novi red ispod.
 *
 * Kako dodati sponzora:
 * 1. Stavite logo u folder public/sponsors/ (npr. novisponzor.png)
 * 2. U listu ispod dodajte: { src: "/sponsors/novisponzor.png", alt: "Naziv" },
 *
 * Ako logo ima svoju pozadinu u boji, dodajte i bg: "#000000" da polje bude iste boje (bez toga je belo).
 * Ako je pozadina preliv ili fotografija, dodajte cover: true da slika ispuni celo polje.
 *
 * Redovi se popunjavaju automatski ravnomerno (npr. 8+8+8 ili 8+8+7 — razlika najviše 1).
 * Redosled u listi = redosled prikaza.
 */

export type Sponsor = { src: string; alt: string; bg?: string; cover?: boolean };

export const SPONSORS: readonly Sponsor[] = [
  { src: "/sponsors/autobarn.jpg", alt: "Autobarn", bg: "#151f29" },
  { src: "/sponsors/autoanaliza-logo.jpg", alt: "AutoAnaliza" },
  { src: "/sponsors/comiautomobili.jpg", alt: "Comi Automobili" },
  { src: "/sponsors/eurogips.png", alt: "Eurogips" },
  { src: "/sponsors/friks.jpg", alt: "Friks", bg: "#2c2a2b" },
  { src: "/sponsors/nedic.jpg", alt: "Nedic" },
  { src: "/sponsors/piccolo.png", alt: "Piccolo" },
  { src: "/sponsors/scf.png", alt: "SCF" },
  { src: "/sponsors/simmaster.webp", alt: "SimMaster" },
  { src: "/sponsors/begus.jpg", alt: "Begus", bg: "#000000" },
  { src: "/sponsors/beltshop.png", alt: "Beltshop" },
  { src: "/sponsors/droplab.jpg", alt: "Droplab", bg: "#080808" },
  { src: "/sponsors/garage55.png", alt: "Garage55" },
  { src: "/sponsors/hyper.jpg", alt: "Hyper", bg: "#2c2a2b" },
  { src: "/sponsors/jovanovic.png", alt: "Jovanović" },
  { src: "/sponsors/mixa.png", alt: "Mixa" },
  { src: "/sponsors/lake.png", alt: "Lake", bg: "#003870" },
  { src: "/sponsors/mr.png", alt: "MR" },
  { src: "/sponsors/paun.jpg", alt: "Paun" },
  { src: "/sponsors/reddox.png", alt: "Reddox" },
  { src: "/sponsors/vagsoccg.jpg", alt: "VAG SoC CG", bg: "#010101" },
  { src: "/sponsors/vagsocljub.jpg", alt: "VAG SoC Ljub" },
  { src: "/sponsors/vagspeedshop.jpg", alt: "VAG Speed Shop", bg: "#000000" },
  { src: "/sponsors/manojlovic.png", alt: "Manojlović" },
  { src: "/sponsors/cvele.jpg", alt: "Cvele", cover: true },
  { src: "/sponsors/ferdinand.png", alt: "Ferdinand", bg: "#231f20" },
];
