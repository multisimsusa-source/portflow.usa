import { stateTiles } from "@/lib/us-map"

/**
 * US area codes by state, used only to light a state on the public map.
 * Source: the open Area Code Geolocation Database (github.com/ravisorg/Area-Code-Geolocation-Database),
 * state of the most common city per code, plus recent overlay codes added by hand.
 * This list is also what dealers can order: a code missing here is refused (see checkAreaCode),
 * so add a new overlay code here when it goes into service.
 */

const codesByState: Record<string, string> = {
  AK: "907",
  AL: "205 251 256 334 659",
  AR: "327 479 501 870",
  AZ: "480 520 602 623 928",
  CA: "209 213 279 310 323 341 350 357 369 408 415 424 442 510 530 559 562 619 626 628 650 657 661 669 707 714 747 760 805 818 820 831 858 909 916 925 949 951",
  CO: "303 719 720 970 983",
  CT: "203 860 959",
  DC: "202",
  DE: "302",
  FL: "239 305 321 352 386 407 448 561 645 656 689 727 728 754 772 786 813 850 863 904 941 954",
  GA: "229 404 478 678 706 762 770 912 943",
  HI: "808",
  IA: "319 515 563 641 712",
  ID: "208 986",
  IL: "217 224 309 312 331 447 464 618 630 708 773 779 815 847 861",
  IN: "219 260 317 463 574 765 812 930",
  KS: "316 620 785 913",
  KY: "270 364 502 606 859",
  LA: "225 318 337 504 985",
  MA: "339 351 413 508 617 774 781 857 978",
  MD: "227 238 240 301 410 443 667",
  ME: "207",
  MI: "231 248 269 313 517 586 616 734 810 947 989",
  MN: "218 320 507 612 651 763 952",
  MO: "314 417 557 573 636 660 816",
  MS: "228 471 601 662 769",
  MT: "406",
  NC: "252 336 472 704 743 828 910 919 980 984",
  ND: "701",
  NE: "308 402 531",
  NH: "603",
  NJ: "201 551 609 640 732 848 856 862 908 973",
  NM: "505 575",
  NV: "702 725 775",
  NY: "212 315 329 332 347 363 516 518 585 607 624 631 646 680 716 718 838 845 914 917 929",
  OH: "216 220 234 283 326 330 380 419 436 440 513 567 614 740 937",
  OK: "405 539 572 580 918",
  OR: "458 503 541 971",
  PA: "215 267 272 412 445 484 568 570 582 610 717 724 814 835 878",
  RI: "401",
  SC: "803 839 843 854 864",
  SD: "605",
  TN: "423 615 629 731 865 901 931",
  TX: "210 214 254 281 325 346 361 409 432 469 512 682 713 726 737 806 817 830 832 903 915 936 940 945 956 972 979",
  UT: "385 435 801",
  VA: "276 434 540 571 703 757 804 826 948",
  VT: "802",
  WA: "206 253 360 425 509 564",
  WI: "262 274 353 414 534 608 715 920",
  WV: "304 681",
  WY: "307",
}

export const stateOfAreaCode: Record<string, string> = Object.fromEntries(
  Object.entries(codesByState).flatMap(([state, codes]) => codes.split(" ").map((code) => [code, state]))
)

export const areaCodesOf = (state: string) => codesByState[state]?.split(" ") ?? []

const stateNames = Object.fromEntries(stateTiles.map((t) => [t.code, t.name]))

/** US territories: real US numbers, off the 50-state map. */
const territories: Record<string, string> = {
  "340": "the US Virgin Islands",
  "670": "the Northern Mariana Islands",
  "671": "Guam",
  "684": "American Samoa",
  "787": "Puerto Rico",
  "939": "Puerto Rico",
}

/** Codes in the same dialling plan that belong to other countries. */
const abroad: Record<string, string> = Object.fromEntries([
  ...("204 226 236 249 250 257 263 289 306 343 354 365 367 368 382 403 416 418 428 431 437 438 450 468 474 506 514 519 548 579 581 584 587 604 613 639 647 672 683 705 709 742 753 778 780 782 807 819 825 867 873 879 902 905 942"
    .split(" ")
    .map((c) => [c, "Canada"])),
  ["242", "the Bahamas"], ["246", "Barbados"], ["264", "Anguilla"], ["268", "Antigua and Barbuda"],
  ["284", "the British Virgin Islands"], ["345", "the Cayman Islands"], ["441", "Bermuda"], ["473", "Grenada"],
  ["649", "the Turks and Caicos Islands"], ["658", "Jamaica"], ["876", "Jamaica"], ["664", "Montserrat"],
  ["721", "Sint Maarten"], ["758", "Saint Lucia"], ["767", "Dominica"], ["784", "Saint Vincent and the Grenadines"],
  ["809", "the Dominican Republic"], ["829", "the Dominican Republic"], ["849", "the Dominican Republic"],
  ["868", "Trinidad and Tobago"], ["869", "Saint Kitts and Nevis"],
])

export type AreaCodeCheck =
  | { status: "incomplete" | "invalid"; message: string }
  | { status: "valid"; message: string; place?: string; state?: string }

/**
 * What a typed area code means, in one sentence. The home map and the order form both show
 * this, and the order action checks it, so all three agree. Only codes on the state list or
 * the territories list can be ordered; anything else, well formed or not, is refused.
 */
export function checkAreaCode(code: string): AreaCodeCheck {
  if (code.length < 3) return { status: "incomplete", message: "Three digits, like 212 or 713" }
  if (!/^[2-9]\d{2}$/.test(code)) return { status: "invalid", message: "US area codes start with 2 to 9" }
  if (code.endsWith("11")) return { status: "invalid", message: `${code} is a service number, not an area code` }
  if (abroad[code]) return { status: "invalid", message: `${code} is in ${abroad[code]}, not the US` }
  const state = stateOfAreaCode[code]
  const place = state ? stateNames[state] : territories[code]
  if (place) return { status: "valid", message: `${code} is in ${place}`, place, state }
  return { status: "invalid", message: `${code} isn't a US area code we can order` }
}

/** A US area code dealers can order: on the state or territory list. */
export const isAreaCode = (value: string) => checkAreaCode(value).status === "valid"
